import crypto from "crypto";
import ForgottenPasswordTokenModel from "../models/forgottenPasswordToken";
import CartModel from "../models/cart.model";
import OrderModel from "../models/order.model";
import RegistrationTokenModel from "../models/registrationToken";
import UserModel from "../models/user.model";
import { clearUserSession, setUserCookie } from "../sessions/userSession";
import {
  IUserActivationResponse,
  IUserChangePasswordResponse,
  IUserData,
  IUserDeleteAccountResponse,
  IUserForgottenPasswordResponse,
  IUserLogoutResponse,
  IUserProfileUpdateResponse,
  IUserResetPasswordResponse,
  IUserSignInResponse,
  IUserSignUpResponse,
  ServiceResponse,
} from "../types/common";
import { generalInternalServerError } from "../utils/errorObject.server";
import { hashPassword, verifyPassword } from "../utils/passwordHash";
import {
  sendForgottenPasswordEmail,
  sendRegistrationEmail,
  verifyEmailTransporter,
} from "../utils/sendEmail";
import { UserRegister } from "../validations/userRegisterValidations";
import { UserResetPassword } from "../validations/userResetPasswordValdations";
import { serializeMongoose } from "../utils/mongoose";
import {
  UserAccountDeletion,
  UserPasswordChange,
  UserProfile,
} from "../validations/userAccountValidations";

const getActiveUserFilterOption = <T>(options: T = {} as T) => ({
  ...options,
  isActive: true,
});

const addMinutesToCurrentTime = (mins: number) => {
  const currentTime = new Date();
  return currentTime.setMinutes(currentTime.getMinutes() + mins).toString();
};

const generateToken = (length: number) =>
  crypto.randomBytes(length).toString("hex");

export const userSignIn = async ({
  email,
  password,
}: {
  email: string;
  password: string;
}): Promise<ServiceResponse<IUserSignInResponse>> => {
  try {
    const user = await UserModel.findOne(
      getActiveUserFilterOption({ email }),
    ).lean();

    if (!user)
      return generalInternalServerError("ULCNV", 404, { isSuccess: false });

    const passwordVerification = await verifyPassword(password, user.password);

    if (!passwordVerification.isValid)
      return generalInternalServerError("ULCNV", 404, { isSuccess: false });
    if (passwordVerification.needsRehash) {
      await UserModel.updateOne(
        { _id: user._id },
        { $set: { password: await hashPassword(password) } },
      );
    }
    await setUserCookie(user._id.toString());
    return { isSuccess: true };
  } catch (error) {
    return generalInternalServerError("ULISECB", 500, { isSuccess: false });
  }
};

export const userSignUp = async (
  user: UserRegister,
  urlOrigin: string,
): Promise<ServiceResponse<IUserSignUpResponse>> => {
  try {
    const verifyEmailTransporterRes = await verifyEmailTransporter();

    if (!verifyEmailTransporterRes)
      return generalInternalServerError("URFES", 500, {
        isSuccess: false,
      });
    const existingUser = await UserModel.findOne({
      $or: [{ email: user.email }, { phone: user.phone }],
    }).lean();
    if (existingUser?.email === user.email)
      return generalInternalServerError("UREIAIU", 400, {
        isSuccess: false,
      });
    if (existingUser?.phone === user.phone)
      return generalInternalServerError("URPIAIU", 400, {
        isSuccess: false,
      });
    const registeredUser = {
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      password: await hashPassword(user.confirmPassword),
    };
    const createdUser = await UserModel.create(registeredUser);
    const registerToken = await RegistrationTokenModel.create({
      email: createdUser.email,
      token: generateToken(128),
      expirationTime: addMinutesToCurrentTime(30),
    });
    const res = await sendRegistrationEmail({
      urlOrigin,
      link: "/user-activation/" + registerToken.token,
      to: createdUser.email,
    });

    if (!res)
      return generalInternalServerError("URFES", 500, {
        isSuccess: false,
      });
    return { isSuccess: true };
  } catch (error) {
    console.log("🚀 ~ userSignUp ~ error:", error);
    return generalInternalServerError("URISE", 500, {
      isSuccess: false,
    });
  }
};

export const fetchUserData = async (
  userId: string = "",
): Promise<ServiceResponse<IUserData>> => {
  if (userId === "") return { user: null };
  try {
    const user = await UserModel.findOne(
      getActiveUserFilterOption({ _id: userId }),
      {
        _id: 1,
        email: 1,
        firstName: 1,
        lastName: 1,
        phone: 1,
        isActive: 1,
        createdAt: 1,
        updatedAt: 1,
      },
    ).lean();

    if (!user) return generalInternalServerError("GUDUNF", 404, { user: null });
    return { user: serializeMongoose(user) };
  } catch (error) {
    console.log("🚀 ~ fetchUserData ~ error:", error);
    return generalInternalServerError("GUISECB", 500, { user: null });
  }
};

export const updateUserProfile = async (
  userId: string,
  profile: UserProfile,
): Promise<ServiceResponse<IUserProfileUpdateResponse>> => {
  try {
    const existingUserWithPhone = await UserModel.findOne({
      phone: profile.phone,
      _id: { $ne: userId },
    }).lean();
    if (existingUserWithPhone)
      return generalInternalServerError("UPPIAIU", 409, {
        isUpdateSuccess: false,
      });

    const user = await UserModel.findOneAndUpdate(
      getActiveUserFilterOption({ _id: userId }),
      {
        $set: {
          firstName: profile.firstName,
          lastName: profile.lastName,
          phone: profile.phone,
        },
      },
      { new: true, runValidators: true },
    ).lean();

    if (!user)
      return generalInternalServerError("UPUNF", 404, {
        isUpdateSuccess: false,
      });
    return { isUpdateSuccess: true };
  } catch (error) {
    console.error("updateUserProfile failed", error);
    return generalInternalServerError("UPISE", 500, {
      isUpdateSuccess: false,
    });
  }
};

export const changeUserPassword = async (
  userId: string,
  passwordChange: UserPasswordChange,
): Promise<ServiceResponse<IUserChangePasswordResponse>> => {
  try {
    const user = await UserModel.findOne(
      getActiveUserFilterOption({ _id: userId }),
    ).lean();
    if (!user)
      return generalInternalServerError("UCPUNF", 404, {
        isSuccess: false,
      });

    const passwordVerification = await verifyPassword(
      passwordChange.currentPassword,
      user.password,
    );
    if (!passwordVerification.isValid)
      return generalInternalServerError("UCPMIS", 400, {
        isSuccess: false,
      });

    const updateResult = await UserModel.updateOne(
      { _id: user._id },
      { $set: { password: await hashPassword(passwordChange.newPassword) } },
    );
    if (updateResult.matchedCount === 0)
      return generalInternalServerError("UCPUNF", 404, {
        isSuccess: false,
      });
    return { isSuccess: true };
  } catch (error) {
    console.error("changeUserPassword failed", error);
    return generalInternalServerError("UCPIS", 500, {
      isSuccess: false,
    });
  }
};

export const deleteUserAccount = async (
  userId: string,
  accountDeletion: UserAccountDeletion,
): Promise<ServiceResponse<IUserDeleteAccountResponse>> => {
  try {
    const user = await UserModel.findOne(
      getActiveUserFilterOption({ _id: userId }),
    ).lean();
    if (!user)
      return generalInternalServerError("UDEUNF", 404, {
        isSuccess: false,
      });

    const passwordVerification = await verifyPassword(
      accountDeletion.currentPassword,
      user.password,
    );
    if (!passwordVerification.isValid)
      return generalInternalServerError("UDEPMIS", 400, {
        isSuccess: false,
      });

    await CartModel.deleteOne({ userId: user._id });
    await RegistrationTokenModel.deleteMany({ email: user.email });
    await ForgottenPasswordTokenModel.deleteMany({ email: user.email });
    await OrderModel.updateMany(
      { userId: user._id },
      { $set: { userId: null } },
    );

    const deletionResult = await UserModel.deleteOne({ _id: user._id });
    if (deletionResult.deletedCount !== 1)
      return generalInternalServerError("UDEUNF", 404, {
        isSuccess: false,
      });

    await clearUserSession();
    return { isSuccess: true };
  } catch (error) {
    console.error("deleteUserAccount failed", error);
    return generalInternalServerError("UDEISE", 500, {
      isSuccess: false,
    });
  }
};

export const activateUser = async (
  token: string,
): Promise<ServiceResponse<IUserActivationResponse>> => {
  try {
    const activationToken = await RegistrationTokenModel.findOne({
      token,
    }).lean();
    if (!activationToken)
      return generalInternalServerError("UATNF", 404, { activation: false });

    const currentTime = Date.now();
    if (Number(activationToken.expirationTime) < currentTime)
      return generalInternalServerError("UAET", 400, { activation: false });

    await UserModel.findOneAndUpdate(
      { email: activationToken.email },
      { $set: { isActive: true } },
    ).lean();
    return { activation: true };
  } catch (error) {
    return generalInternalServerError("UASWW", 500, { activation: false });
  }
};

export const userForgottenPassword = async (
  urlOrigin: string,
  email: string,
): Promise<ServiceResponse<IUserForgottenPasswordResponse>> => {
  try {
    const verifyEmailTransporterRes = await verifyEmailTransporter();

    if (!verifyEmailTransporterRes)
      return generalInternalServerError("UFPFES", 500, {
        isSuccess: false,
      });
    const user = await UserModel.findOne(
      getActiveUserFilterOption({ email }),
    ).lean();
    if (!user)
      return generalInternalServerError("UFPUNF", 404, {
        sendForgottenPasswordEmail: false,
      });
    const forgottenPasswordToken = await ForgottenPasswordTokenModel.create({
      email: user.email,
      token: generateToken(128),
      expirationTime: addMinutesToCurrentTime(30),
    });
    const res = await sendForgottenPasswordEmail({
      urlOrigin,
      link: "/reset-password/" + forgottenPasswordToken.token,
      to: user.email,
    });
    if (!res)
      return generalInternalServerError("UFPFES", 500, {
        sendForgottenPasswordEmail: false,
      });
    return { sendForgottenPasswordEmail: true };
  } catch (error) {
    return generalInternalServerError("UFPISE", 500, {
      sendForgottenPasswordEmail: false,
    });
  }
};

export const userResetPassword = async (
  userData: UserResetPassword,
): Promise<ServiceResponse<IUserResetPasswordResponse>> => {
  try {
    const userToken = await ForgottenPasswordTokenModel.findOne({
      token: userData.token,
    }).lean();
    if (!userToken)
      return generalInternalServerError("UPRTNF", 404, {
        resetPasswordSuccess: false,
      });
    const currentTime = Date.now();
    if (Number(userToken.expirationTime) < currentTime)
      return generalInternalServerError("UPRET", 400, {
        resetPasswordSuccess: false,
      });
    if (userToken.email !== userData.email)
      return generalInternalServerError("UPRENF", 400, {
        resetPasswordSuccess: false,
      });

    const user = await UserModel.findOneAndUpdate(
      { email: userData.email },
      { $set: { password: await hashPassword(userData.password) } },
    ).lean();
    if (user)
      await ForgottenPasswordTokenModel.findOneAndDelete({
        token: userData.token,
      });
    return { resetPasswordSuccess: true };
  } catch (error) {
    console.log("🚀 ~ userResetPassword ~ error:", error);
    return generalInternalServerError("UPRISE", 500, {
      resetPasswordSuccess: false,
    });
  }
};

export const logoutUser = async (): Promise<
  ServiceResponse<IUserLogoutResponse>
> => {
  try {
    return await clearUserSession();
  } catch (error) {
    return generalInternalServerError("ULF", 500);
  }
};
