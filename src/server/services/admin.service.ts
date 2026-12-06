import AdminModel from "../models/admin.model";
import { clearAdminSession, setAdminCookie } from "../sessions/adminSession";
import {
  IAdminDataResponse,
  IAdminLogoutResponse,
  IAdminSigninResponse,
  ServiceResponse,
} from "../types/common";
import { generalInternalServerError } from "../utils/errorObject.server";
import { hashPassword, verifyPassword } from "../utils/passwordHash";

export const adminSignIn = async ({
  email,
  password,
}: {
  email: string;
  password: string;
}): Promise<ServiceResponse<IAdminSigninResponse>> => {
  try {
    const admin = await AdminModel.findOne({
      email: email,
      isAdmin: true,
    }).lean();

    if (!admin)
      return generalInternalServerError("ULCNV", 404, { isSuccess: false });

    const passwordVerification = await verifyPassword(password, admin.password);

    if (!passwordVerification.isValid)
      return generalInternalServerError("ULCNV", 404, { isSuccess: false });
    if (passwordVerification.needsRehash) {
      await AdminModel.updateOne(
        { _id: admin._id },
        { $set: { password: await hashPassword(password) } },
      );
    }
    await setAdminCookie(admin._id.toString());
    return { isSuccess: true };
  } catch (error) {
    return generalInternalServerError("ULISECB", 500, { isSuccess: false });
  }
};

export const fetchAdminData = async (
  userId: string,
): Promise<ServiceResponse<IAdminDataResponse>> => {
  try {
    const admin = await AdminModel.findOne(
      { _id: userId },
      { _id: 0, email: 1, name: 1, isAdmin: 1 },
    ).lean();

    if (!admin)
      return generalInternalServerError("GADANF", 404, { admin: null });
    return { admin: admin };
  } catch (error) {
    console.log("🚀 ~ fetchAdminData ~ error:", error);
    return generalInternalServerError("GADISECB", 500, { admin: null });
  }
};

export const logoutAdmin = async (): Promise<
  ServiceResponse<IAdminLogoutResponse>
> => {
  try {
    return await clearAdminSession();
  } catch (error) {
    return generalInternalServerError("ALF", 500);
  }
};
