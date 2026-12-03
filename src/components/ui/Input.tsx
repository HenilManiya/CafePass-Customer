import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  TextInputProps,
  ViewStyle,
  Platform,
  Modal,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Eye, EyeOff } from '@/components/Icon';
import { validatePhoneNumberLength, type CountryCode } from 'libphonenumber-js/max';
import RnPhoneInput, {
  getCountryByCca2,
  getCountryByPhoneNumber,
  getNationalPhoneNumber,
  isValidPhoneNumber,
  type ICountry,
} from 'rn-international-phone-number';
import { Colors } from '@/constants/Colors';

// ─────────────────────────────────────────────
// Shared types
// ─────────────────────────────────────────────

interface BaseFieldProps {
  /** Label shown above the input */
  label: string;
  /** Optional right-side label node (e.g. "(Optional)" badge) */
  labelSuffix?: React.ReactNode;
  /** Optional icon placed left of the label text */
  labelIcon?: React.ReactNode;
  /** Inline validation error message */
  error?: string;
  /** Extra style for the outer wrapper View */
  containerStyle?: ViewStyle;
}

// ─────────────────────────────────────────────
// Input  (plain text input)
// ─────────────────────────────────────────────

export interface InputProps extends BaseFieldProps, TextInputProps {}

export function Input({
  label,
  labelSuffix,
  labelIcon,
  error,
  containerStyle,
  ...inputProps
}: InputProps) {
  return (
    <View style={[styles.wrapper, containerStyle]}>
      <FieldLabel
        label={label}
        labelSuffix={labelSuffix}
        labelIcon={labelIcon}
      />
      <TextInput
        placeholderTextColor={Colors.dark.placeholder}
        {...inputProps}
        style={[
          styles.input,
          error ? styles.errorBorder : styles.normalBorder,
          inputProps.style,
        ]}
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

// ─────────────────────────────────────────────
// PasswordInput  (auto-managed visibility toggle)
// ─────────────────────────────────────────────

export interface PasswordInputProps extends BaseFieldProps, Omit<TextInputProps, 'secureTextEntry'> {}

export function PasswordInput({
  label,
  labelSuffix,
  labelIcon,
  error,
  containerStyle,
  ...inputProps
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <View style={[styles.wrapper, containerStyle]}>
      <FieldLabel
        label={label}
        labelSuffix={labelSuffix}
        labelIcon={labelIcon}
      />
      <View style={[styles.passwordRow, error ? styles.errorBorder : styles.normalBorder]}>
        <TextInput
          placeholderTextColor={Colors.dark.placeholder}
          {...inputProps}
          secureTextEntry={!visible}
          style={[styles.passwordInput, inputProps.style]}
        />
        <TouchableOpacity
          onPress={() => setVisible(v => !v)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          style={styles.eyeButton}
        >
          {visible
            ? <EyeOff size={18} color={Colors.dark.muted} />
            : <Eye size={18} color={Colors.dark.muted} />}
        </TouchableOpacity>
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

// ─────────────────────────────────────────────
// Internal: shared label row
// ─────────────────────────────────────────────

function FieldLabel({
  label,
  labelSuffix,
  labelIcon,
}: {
  label: string;
  labelSuffix?: React.ReactNode;
  labelIcon?: React.ReactNode;
}) {
  const hasExtras = labelIcon || labelSuffix;
  if (!hasExtras) {
    return <Text style={styles.label}>{label}</Text>;
  }
  return (
    <View style={styles.labelRow}>
      {labelIcon}
      <Text style={styles.label}>
        {label}
        {labelSuffix ? <Text style={styles.labelSuffix}> {labelSuffix}</Text> : null}
      </Text>
    </View>
  );
}

// ─────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 14,
  },

  // Label
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 6,
  },
  label: {
    color: Colors.dark.muted,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontSize: 11,
    marginBottom: 6,
  },
  labelSuffix: {
    color: Colors.dark.placeholder,
    fontWeight: '400',
    textTransform: 'none',
    letterSpacing: 0,
    fontSize: 11,
  },

  // Text input
  input: {
    backgroundColor: Colors.dark.dark || Colors.dark.inputBackground,
    paddingHorizontal: 14,
    borderRadius: 14,
    color: Colors.dark.text,
    height: 48,
    fontSize: 14,
    borderWidth: 1,
  },

  // Password row
  passwordRow: {
    backgroundColor: Colors.dark.dark || Colors.dark.inputBackground,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderWidth: 1,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 14,
    color: Colors.dark.text,
    height: '100%',
    fontSize: 14,
  },
  eyeButton: {
    paddingHorizontal: 14,
  },

  // Borders
  normalBorder: {
    borderColor: Colors.dark.borderSubtle || Colors.dark.primaryMuted,
  },
  errorBorder: {
    borderColor: Colors.dark.errorBorderStrong || Colors.dark.hex_ef4444,
  },

  // Error
  errorText: {
    color: Colors.dark.error,
    fontSize: 11,
    marginTop: 5,
    marginLeft: 2,
  },
  phoneContainer: {
    backgroundColor: Colors.dark.dark,
    borderRadius: 14,
    height: 48,
    borderWidth: 1,
  },
  phoneFlagContainer: {
    backgroundColor: 'transparent',
    borderTopLeftRadius: 14,
    borderBottomLeftRadius: 14,
    paddingHorizontal: 12,
  },
  phoneDivider: {
    backgroundColor: Colors.dark.borderSubtle,
  },
  phoneCallingCode: {
    color: Colors.dark.text,
    fontSize: 14,
    fontWeight: '600',
  },
  phoneInputText: {
    color: Colors.dark.text,
    fontSize: 14,
  },
  modalContainer: {
    flex: 1,
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContent: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '75%',
    borderRadius: 20,
    backgroundColor: Colors.dark.cardBackground,
    borderWidth: 1,
    borderColor: Colors.dark.borderSubtle,
  },
  modalSearchInput: {
    backgroundColor: Colors.dark.dark,
    color: Colors.dark.text,
    borderColor: Colors.dark.borderSubtle,
    borderRadius: 12,
  },
  modalCountryItem: {
    backgroundColor: Colors.dark.dark,
    borderColor: Colors.dark.borderSubtle,
    borderRadius: 12,
  },
  dateModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  dateModalSheet: {
    backgroundColor: Colors.dark.cardBackground,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderColor: Colors.dark.borderSubtle,
  },
  dateModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.borderSubtle,
  },
  dateModalCancel: {
    color: Colors.dark.muted,
    fontSize: 15,
  },
  dateModalDone: {
    color: Colors.dark.primary,
    fontSize: 15,
    fontWeight: 'bold',
  },
});

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDisplayDate(iso: string): string {
  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : iso;
}

export function DateInput({
  label,
  labelSuffix,
  labelIcon,
  error,
  containerStyle,
  value = '',
  onChangeText,
}: InputProps) {
  const [showPicker, setShowPicker] = useState(false);
  const parsedDate = value ? new Date(`${value}T00:00:00`) : new Date(2000, 0, 1);
  const safeDate = isNaN(parsedDate.getTime()) ? new Date(2000, 0, 1) : parsedDate;
  const [tempDate, setTempDate] = useState<Date>(safeDate);
  const todayIso = toIsoDate(new Date());

  return (
    <View style={[styles.wrapper, containerStyle]}>
      <FieldLabel
        label={label}
        labelSuffix={labelSuffix}
        labelIcon={labelIcon}
      />

      {Platform.OS === 'web' ? (
        <View
          style={[
            styles.passwordRow,
            error ? styles.errorBorder : styles.normalBorder,
            { paddingHorizontal: 14 },
          ]}
        >
          <input
            type="date"
            value={value}
            min="1900-01-01"
            max={todayIso}
            onChange={(e) => onChangeText?.(e.target.value)}
            style={{
              flex: 1,
              width: '100%',
              height: '100%',
              backgroundColor: 'transparent',
              border: 'none',
              outline: 'none',
              color: value ? Colors.dark.text : Colors.dark.placeholder,
              fontSize: 14,
              colorScheme: 'dark',
              fontFamily: 'inherit',
            }}
          />
        </View>
      ) : (
        <>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              setTempDate(safeDate);
              setShowPicker(true);
            }}
            style={[
              styles.passwordRow,
              error ? styles.errorBorder : styles.normalBorder,
              { paddingHorizontal: 14 },
            ]}
          >
            <Text style={{ color: value ? Colors.dark.text : Colors.dark.placeholder, fontSize: 14 }}>
              {value ? formatDisplayDate(value) : 'Select Date of Birth'}
            </Text>
          </TouchableOpacity>

          {showPicker && Platform.OS === 'android' && (
            <DateTimePicker
              value={safeDate}
              mode="date"
              display="default"
              minimumDate={new Date(1900, 0, 1)}
              maximumDate={new Date()}
              onChange={(event, selected) => {
                setShowPicker(false);
                if (event.type === 'set' && selected) {
                  onChangeText?.(toIsoDate(selected));
                }
              }}
            />
          )}

          {showPicker && Platform.OS === 'ios' && (
            <Modal transparent animationType="fade" visible={showPicker}>
              <View style={styles.dateModalBackdrop}>
                <View style={styles.dateModalSheet}>
                  <View style={styles.dateModalHeader}>
                    <TouchableOpacity onPress={() => setShowPicker(false)}>
                      <Text style={styles.dateModalCancel}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => {
                        onChangeText?.(toIsoDate(tempDate));
                        setShowPicker(false);
                      }}
                    >
                      <Text style={styles.dateModalDone}>Done</Text>
                    </TouchableOpacity>
                  </View>
                  <DateTimePicker
                    value={tempDate}
                    mode="date"
                    display="spinner"
                    themeVariant="dark"
                    minimumDate={new Date(1900, 0, 1)}
                    maximumDate={new Date()}
                    onChange={(_, selected) => {
                      if (selected) setTempDate(selected);
                    }}
                  />
                </View>
              </View>
            </Modal>
          )}
        </>
      )}

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

// ─────────────────────────────────────────────
// PhoneInput  (rn-international-phone-number)
// ─────────────────────────────────────────────

function getDialCode(country: ICountry | null): string {
  if (!country?.idd?.root) return '+91';
  const suffix = country.idd.suffixes?.length === 1 ? country.idd.suffixes[0] : '';
  return `${country.idd.root}${suffix}`;
}

export function isValidInternationalPhone(phone: string): boolean {
  const country = getCountryByPhoneNumber(phone) ?? getCountryByCca2('IN');
  if (!country) return false;
  return isValidPhoneNumber(getNationalPhoneNumber(phone) || phone, country);
}

export function PhoneInput({
  label,
  labelSuffix,
  labelIcon,
  error,
  containerStyle,
  value = '',
  onChangeText,
}: InputProps) {
  const [selectedCountry, setSelectedCountry] = useState<ICountry | null>(() =>
    (value ? getCountryByPhoneNumber(value) : undefined) ?? getCountryByCca2('IN') ?? null
  );
  const [nationalNumber, setNationalNumber] = useState(() =>
    value ? getNationalPhoneNumber(value) : ''
  );

  useEffect(() => {
    if (!value) return;
    const digitsInValue = value.replace(/\D/g, '');
    const currentDigits = nationalNumber.replace(/\D/g, '');
    if (digitsInValue && !digitsInValue.endsWith(currentDigits)) {
      const timer = setTimeout(() => {
        setSelectedCountry(
          getCountryByPhoneNumber(value) ?? getCountryByCca2('IN') ?? null
        );
        setNationalNumber(getNationalPhoneNumber(value));
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [value, nationalNumber]);

  const handlePhoneChange = (nextNational: string) => {
    const newDigits = nextNational.replace(/\D/g, '');
    const oldDigits = nationalNumber.replace(/\D/g, '');

    if (newDigits.length > oldDigits.length && selectedCountry) {
      const cca2 = selectedCountry.cca2 as CountryCode;
      const lengthStatus = cca2 ? validatePhoneNumberLength(newDigits, cca2) : undefined;
      if (
        lengthStatus === 'TOO_LONG' ||
        (isValidPhoneNumber(oldDigits, selectedCountry) &&
          !isValidPhoneNumber(newDigits, selectedCountry))
      ) {
        return;
      }
    }

    setNationalNumber(nextNational);
    onChangeText?.(newDigits ? `${getDialCode(selectedCountry)}${newDigits}` : '');
  };

  const handleCountryChange = (nextCountry: ICountry) => {
    setSelectedCountry(nextCountry);
    const digits = nationalNumber.replace(/\D/g, '');
    if (digits) {
      onChangeText?.(`${getDialCode(nextCountry)}${digits}`);
    }
  };

  return (
    <View style={[styles.wrapper, containerStyle]}>
      <FieldLabel
        label={label}
        labelSuffix={labelSuffix}
        labelIcon={labelIcon}
      />
      <RnPhoneInput
        theme="dark"
        defaultCountry="IN"
        popularCountries={['IN', 'US', 'GB', 'AE', 'CA', 'AU']}
        modalType="popup"
        value={nationalNumber}
        onChangePhoneNumber={handlePhoneChange}
        country={selectedCountry}
        onChangeCountry={handleCountryChange}
        placeholder="98765 43210"
        phoneInputPlaceholderTextColor={Colors.dark.placeholder}
        modalSearchInputPlaceholderTextColor={Colors.dark.placeholder}
        modalStyles={{
          container: styles.modalContainer,
          content: styles.modalContent,
          searchInput: styles.modalSearchInput,
          countryItem: styles.modalCountryItem,
        }}
        phoneInputStyles={{
          container: [
            styles.phoneContainer,
            error ? styles.errorBorder : styles.normalBorder,
          ],
          flagContainer: styles.phoneFlagContainer,
          divider: styles.phoneDivider,
          callingCode: styles.phoneCallingCode,
          input: [
            styles.phoneInputText,
            Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : null,
          ],
          caret: { color: Colors.dark.textSecondary },
        }}
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}
