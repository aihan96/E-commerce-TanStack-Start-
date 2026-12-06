import { Box, Flex, Skeleton, Text } from "@mantine/core";
import { CountryCode } from "libphonenumber-js";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import {
  getCountryCodeFromLocale,
  mappedLocaleToCountryCode,
} from "~/common/localization/names";
import { m } from "~/paraglide/messages";
import { getLocale } from "~/paraglide/runtime";
const ReactFlagsSelect = lazy(() => import("react-flags-select"));

export default function usePhoneInput({
  renderTextInput,
  hideLabel = false,
  useCachedCountryCode = false,
}: {
  renderTextInput: () => React.ReactNode;
  hideLabel?: boolean;
  useCachedCountryCode?: boolean;
}) {
  const locale = getLocale();
  const CACHED_COUNTRY_CODE = window.localStorage.getItem(
    "CACHED_COUNTRY_CODE",
  ) as CountryCode | null;

  const [selectedCountryCode, setSelectedCountryCode] = useState<CountryCode>(
    useCachedCountryCode
      ? CACHED_COUNTRY_CODE || getCountryCodeFromLocale(locale)
      : getCountryCodeFromLocale(locale),
  );
  const countries = useMemo(() => Object.values(mappedLocaleToCountryCode), []);

  useEffect(() => {
    if (useCachedCountryCode) {
      window.localStorage.setItem("CACHED_COUNTRY_CODE", selectedCountryCode);
    }
  }, [selectedCountryCode]);

  const renderPhoneInput = () => {
    return (
      <>
        {!hideLabel && (
          <Flex gap={3}>
            <Text size="sm" data-required="true">
              {m.phone()}
            </Text>
            <Text size="sm" c={"red"}>
              *
            </Text>
          </Flex>
        )}
        <Flex
          mb={0}
          gap="xs"
          justify="flex-start"
          align="flex-start"
          direction="row"
          wrap="nowrap"
        >
          <Suspense fallback={<Skeleton height={10} radius="xs" />}>
            <Box>
              <ReactFlagsSelect
                className="flags"
                selectButtonClassName="flags-button"
                optionsSize={20}
                showSecondarySelectedLabel={false}
                showSecondaryOptionLabel={false}
                showSelectedLabel={false}
                showOptionLabel={false}
                countries={countries}
                selected={selectedCountryCode}
                placeholder={""}
                onSelect={(code) => setSelectedCountryCode(code as CountryCode)}
              />
            </Box>
          </Suspense>
          {renderTextInput()}
        </Flex>
      </>
    );
  };

  return {
    selectedCountryCode,
    renderPhoneInput,
  };
}
