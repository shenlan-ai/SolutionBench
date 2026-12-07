import { RouterProvider } from "@tanstack/react-router";
import { SlProvider } from "@shenlan/ui";
import { useState } from "react";

import { AlertProvider } from "./alerts";
import { I18nProvider, useI18n } from "./i18n";
import { createAppRouter, type AppRouter } from "./router";

export default function App({ router }: { router?: AppRouter }) {
  const [ownedRouter] = useState(() => router ?? createAppRouter());
  return (
    <I18nProvider>
      <ShenlanRoot>
        <RouterProvider router={ownedRouter} />
      </ShenlanRoot>
    </I18nProvider>
  );
}

function ShenlanRoot({ children }: { children: React.ReactNode }) {
  const { language } = useI18n();
  return (
    <SlProvider
      surface="workbench"
      locale={language === "en" ? "en-US" : "zh-CN"}
      className="shenlan-provider"
    >
      <AlertProvider>{children}</AlertProvider>
    </SlProvider>
  );
}
