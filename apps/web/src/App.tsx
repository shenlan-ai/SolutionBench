import { RouterProvider } from "@tanstack/react-router";
import { useState } from "react";

import { I18nProvider } from "./i18n";
import { createAppRouter, type AppRouter } from "./router";

export default function App({ router }: { router?: AppRouter }) {
  const [ownedRouter] = useState(() => router ?? createAppRouter());
  return (
    <I18nProvider>
      <RouterProvider router={ownedRouter} />
    </I18nProvider>
  );
}
