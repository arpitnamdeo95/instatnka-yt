export interface SmsProvider {
  sendOtp(phone: string, otp: string): Promise<{ ok: boolean; error?: string }>;
}

class MockSmsProvider implements SmsProvider {
  async sendOtp(phone: string, otp: string) {
    console.info(`[MockSMS] Sending OTP ${otp} to ${phone}`);
    return { ok: true };
  }
}

export function getSmsProvider(): SmsProvider {
  const provider = process.env.SMS_PROVIDER || "mock";
  if (provider === "mock") {
    return new MockSmsProvider();
  }
  // Future DLT-registered providers (Fast2SMS, MSG91, Twilio) plug in here
  return new MockSmsProvider();
}
