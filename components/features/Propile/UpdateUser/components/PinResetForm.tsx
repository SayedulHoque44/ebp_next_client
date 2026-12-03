"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { CiLock } from "react-icons/ci";
import { FaSave } from "react-icons/fa";
import useAuth from "@/features/Auth/hooks/useAuth";
import UserHooks from "@/features/User/hooks/user.hooks";
import Button from "@/components/ui/Button";
import { errorToast, successToast } from "@/utils/toast";
import { validatePin } from "../../utils/profileValidation";
import FormField from "./FormField";

interface Props {
  /** The user whose PIN is changed (the profile being viewed) */
  targetUserId: string;
}

const autocompleteMap = {
  currentPin: "current-password",
  newPin: "new-password",
  confirmPin: "new-password",
};

/**
 * Security → PIN change, via its own API: PATCH /users/:userId/pin.
 * - Own PIN (student or admin): Current PIN required, checked by the server;
 *   afterwards the server ends all sessions, so we log out → /login.
 * - Admin changing another user's PIN: no Current PIN; admin stays logged in,
 *   that user must log in again with the new PIN.
 * The client never reads the user's PIN for this.
 */
const PinResetForm = ({ targetUserId }: Props) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user: loggedUser, logout } = useAuth();
  const isSelf = !!loggedUser?._id && loggedUser._id === targetUserId;

  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const changePinMutation = UserHooks.useChangeUserPinMutation();

  const digitsOnly =
    (setter: (value: string) => void) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      if (/^\d{0,6}$/.test(value)) setter(value);
    };

  const newPinCheck = newPin ? validatePin(newPin) : null;
  const errors: Record<string, string> = {};
  if (newPinCheck && !newPinCheck.isValid) {
    errors.newPin = newPinCheck.error || "Invalid PIN";
  } else if (isSelf && newPin && newPin === currentPin) {
    errors.newPin = "New PIN must be different from the current PIN";
  }
  if (confirmPin && confirmPin !== newPin) {
    errors.confirmPin = "PINs do not match";
  }

  const currentPinOk = !isSelf || /^\d{4,6}$/.test(currentPin);
  const canSubmit =
    currentPinOk &&
    !!newPinCheck?.isValid &&
    confirmPin === newPin &&
    Object.keys(errors).length === 0 &&
    !changePinMutation.isLoading;

  const resetFields = () => {
    setCurrentPin("");
    setNewPin("");
    setConfirmPin("");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canSubmit) return;
    try {
      const result = await changePinMutation.mutateAsync({
        userId: targetUserId,
        data: {
          newPin: Number(newPin),
          ...(isSelf ? { currentPin: Number(currentPin) } : {}),
        },
      });
      resetFields();
      if (result?.data?.reLoginRequired) {
        successToast(result?.message || "PIN changed. Please log in again.");
        await logout();
        router.push("/login");
        return;
      }
      successToast(result?.message || "PIN changed successfully.");
      await queryClient.invalidateQueries({
        queryKey: ["single-user", targetUserId],
      });
    } catch (error: unknown) {
      errorToast({ error });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <p className="text-sm text-gray-600">
        {isSelf
          ? "Change your PIN. You will need to log in again on all your devices."
          : "Set a new PIN for this user. They will need to log in again with the new PIN."}
      </p>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {isSelf && (
          <FormField
            icon={CiLock}
            label="Current PIN"
            name="currentPin"
            value={currentPin}
            onChange={digitsOnly(setCurrentPin)}
            placeholder="Enter current PIN"
            type="password"
            autocompleteMap={autocompleteMap}
          />
        )}
        <FormField
          icon={CiLock}
          label="New PIN"
          name="newPin"
          value={newPin}
          onChange={digitsOnly(setNewPin)}
          error={errors.newPin}
          placeholder="4-6 digits"
          type="password"
          autocompleteMap={autocompleteMap}
        />
        <FormField
          icon={CiLock}
          label="Confirm New PIN"
          name="confirmPin"
          value={confirmPin}
          onChange={digitsOnly(setConfirmPin)}
          error={errors.confirmPin}
          placeholder="Repeat new PIN"
          type="password"
          autocompleteMap={autocompleteMap}
        />
      </div>
      <div className="flex border-t border-gray-100 pt-4">
        <Button
          type="submit"
          loading={changePinMutation.isLoading}
          disabled={!canSubmit}
          className="cursor-pointer"
          leftIcon={!changePinMutation.isLoading ? <FaSave /> : null}
        >
          {changePinMutation.isLoading ? "Changing PIN..." : "Change PIN"}
        </Button>
      </div>
    </form>
  );
};

export default PinResetForm;
