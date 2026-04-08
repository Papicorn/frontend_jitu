"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

type NavtopDashboardProps = {
  title: string;
  showBackButton?: boolean;
  backUrl?: string;
};

const SETTINGS_KEY = "jitu_app_settings";
const DEFAULT_PROFILE_IMAGE = "/assets/image/profile.png";

export default function NavtopDashboard({ title, showBackButton = false, backUrl = "/" }: NavtopDashboardProps) {
  const [profileImage, setProfileImage] = useState(DEFAULT_PROFILE_IMAGE);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SETTINGS_KEY);
      if (!raw) return;

      const parsed = JSON.parse(raw) as { profilePhoto?: string };
      if (parsed?.profilePhoto) {
        setProfileImage(parsed.profilePhoto);
      }
    } catch (err) {
      console.error("Failed to load profile photo from settings", err);
    }
  }, []);

  return (
    <>
      <div className="bg-[#FFCA40] w-full py-4 rounded-bl-3xl rounded-br-3xl shadow-[inset_0_-4px_9px_-1px_rgba(0,0,0,0.1)]">
        <div className="w-full max-w-[430px] px-5 sm:px-4 mx-auto flex-col">
          <div className="text-center flex justify-between space-x-3 items-center">
            {showBackButton ? (
              <Link href={backUrl}>
                <Image src="/assets/image/arrow_left.svg" width={40} height={100} alt="Back icon" />
              </Link>
            ) : (
              <div className="w-[40px]" />
            )}
            <h2 className="text-2xl font-bold text-zinc-700 w-full items-center">{title}</h2>
            <Link href="/profile">
              <Image src={profileImage} width={60} height={100} alt="Profile image" />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
