"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@notion-kit/ui/primitives";

export default function MemberAvatar({ src }: { src?: string }) {
  return (
    <Avatar>
      <AvatarImage src={src} alt="Ada Lovelace" />
      <AvatarFallback delay={150} aria-label="Ada Lovelace">
        AL
      </AvatarFallback>
    </Avatar>
  );
}
