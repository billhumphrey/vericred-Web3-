"use client";

import { QRCodeSVG } from "qrcode.react";

export function QRCode({ value, size = 176 }: { value: string; size?: number }) {
  return (
    <div className="inline-flex rounded-xl bg-[#eef1f8] p-4">
      <QRCodeSVG value={value} size={size} fgColor="#0b0f1a" bgColor="#eef1f8" level="M" />
    </div>
  );
}
