/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMemo } from "react";
import { useFormContext } from "react-hook-form";
import { Country, State, City } from "country-state-city";
import { MapPin } from "lucide-react";
import TextInput from "../../../Reusable/TextInput/TextInput";
import SelectDropdown from "../../../Reusable/SelectDropdown/SelectDropdown";

const LocationStep = () => {
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<any>();

  const selectedCountryName = watch("location.country") || "";
  const selectedStateName = watch("location.state") || "";

  // All countries
  const allCountries = useMemo(() => Country.getAllCountries(), []);

  // Country options → value is full country NAME
  const countryOptions = useMemo(
    () =>
      allCountries.map((c: any) => ({
        label: c.name,
        value: c.name,
      })),
    [allCountries]
  );

  // Find ISO code from selected country name
  const countryIsoCode = useMemo(() => {
    const found = allCountries.find(
      (c: any) =>
        c.name.toLowerCase() === selectedCountryName.trim().toLowerCase()
    );
    return found?.isoCode || "";
  }, [allCountries, selectedCountryName]);

  // States of selected country
  const countryStates = useMemo(() => {
    if (!countryIsoCode) return [];
    return State.getStatesOfCountry(countryIsoCode);
  }, [countryIsoCode]);

  // State options → value is full state NAME
  const stateOptions = useMemo(
    () =>
      countryStates.map((s: any) => ({
        label: s.name,
        value: s.name,
      })),
    [countryStates]
  );

  // Find ISO code from selected state name
  const stateIsoCode = useMemo(() => {
    const found = countryStates.find(
      (s: any) => s.name.toLowerCase() === selectedStateName.trim().toLowerCase()
    );
    return found?.isoCode || "";
  }, [countryStates, selectedStateName]);

  // Cities of selected state
  const cityOptions = useMemo(() => {
    if (!countryIsoCode || !stateIsoCode) return [];
    return City.getCitiesOfState(countryIsoCode, stateIsoCode).map((c: any) => ({
      label: c.name,
      value: c.name,
    }));
  }, [countryIsoCode, stateIsoCode]);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-neutral-10 mb-4 font-Inter flex items-center gap-2">
          <MapPin size={18} className="text-primary-10" />
          Location Information
        </h3>

        <div className="space-y-4">
          {/* Address */}
          <TextInput
            label="Address"
            placeholder="Enter full address"
            error={errors.location?.address}
            {...register("location.address", {
              required: "Address is required",
            })}
          />

          {/* Country / State / City */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <SelectDropdown
              label="Country"
              options={countryOptions}
              error={errors.location?.country}
              value={selectedCountryName}
              {...register("location.country", {
                required: "Country is required",
              })}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                const value = e.target.value;
                setValue("location.country", value, {
                  shouldValidate: true,
                  shouldDirty: true,
                });
                setValue("location.state", "", { shouldValidate: true });
                setValue("location.city", "", { shouldValidate: true });
              }}
            />

            <SelectDropdown
              label="State"
              options={stateOptions}
              error={errors.location?.state}
              value={selectedStateName}
              disabled={!selectedCountryName}
              {...register("location.state", {
                required: "State is required",
              })}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                const value = e.target.value;
                setValue("location.state", value, {
                  shouldValidate: true,
                  shouldDirty: true,
                });
                setValue("location.city", "", { shouldValidate: true });
              }}
            />

            <SelectDropdown
              label="City"
              options={cityOptions}
              error={errors.location?.city}
              disabled={!selectedStateName}
              {...register("location.city")}
              value={watch("location.city") || ""}
              isRequired={false}
            />
          </div>

          {/* Google Map URL */}
          <TextInput
            label="Google Map URL"
            type="url"
            placeholder="Enter Google Maps link (e.g., https://maps.google.com/...)"
            error={errors.location?.googleMapUrl}
            {...register("location.googleMapUrl")}
            isRequired={false}
          />
        </div>
      </div>
    </div>
  );
};

export default LocationStep;