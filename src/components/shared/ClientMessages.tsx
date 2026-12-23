import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import type { ReactElement, ReactNode } from "react";
import { pickMessages } from "@/lib/client-messages";

interface ClientMessagesProps {
  paths: readonly string[];
  children: ReactNode;
}

export async function ClientMessages({
  paths,
  children,
}: ClientMessagesProps): Promise<ReactElement> {
  const messages = pickMessages(await getMessages(), paths);
  return (
    <NextIntlClientProvider messages={messages}>
      {children}
    </NextIntlClientProvider>
  );
}
