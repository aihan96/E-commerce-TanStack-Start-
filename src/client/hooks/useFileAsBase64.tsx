import { Dispatch, SetStateAction } from "react";
import { Base64WithProps, FilesWithProps } from "~/common/types/common";

type UseFileAsBase64Props = {
  setBase64Strings: Dispatch<SetStateAction<Base64WithProps[]>>;
};

export default function useFileAsBase64({
  setBase64Strings,
}: UseFileAsBase64Props) {
  const readFileAsBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result as string;
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const convertFilesToBase64 = (
    files: FilesWithProps[],
    isMultiple: boolean = true
  ) => {
    if (files && files.length > 0) {
      const promises: Promise<string>[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const promise = readFileAsBase64(file.file);
        promises.push(promise);
      }
      Promise.all(promises).then((base64Array: string[]) => {
        const mappedBase64Array = base64Array.map(
          (base64, index) =>
            ({
              name: files[index].file.name,
              id: files[index].id,
              file: base64,
              isThumbnail: files[index].isThumbnail,
            } as Base64WithProps)
        );
        isMultiple
          ? setBase64Strings((prev) => [...prev, ...mappedBase64Array])
          : setBase64Strings([...mappedBase64Array]);
      });
    }
  };

  return { convertFilesToBase64 };
}
