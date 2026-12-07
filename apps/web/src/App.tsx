import { SlProvider } from "@shenlan/ui";

import { AppShell } from "./AppShell";
import type { MountRemote } from "./host/garfish-runtime";
import { I18nProvider, useI18n } from "./i18n";
import { HostNavigationProvider } from "./shared/microfrontend/HostNavigationProvider";

export default function App({ mountRemote }: { mountRemote?: MountRemote } = {}) {
  return (
    <I18nProvider>
      <HostNavigationProvider>
        <ShenlanRoot>
          <AppShell mountRemote={mountRemote} />
        </ShenlanRoot>
      </HostNavigationProvider>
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
