import { PlanDetailPage, PlansPage } from "./PlansPage";
import { createReactRemote } from "../../src/shared/microfrontend/create-react-remote";
import { RemoteRoute } from "../../src/shared/microfrontend/remote-root";

const remote = createReactRemote(() => (
  <RemoteRoute
    listPath="/plans"
    list={<PlansPage />}
    detail={<PlanDetailPage />}
  />
));

export const mount = remote.mount;
export const update = remote.update;
export const unmount = remote.unmount;
export const provider = remote.provider;
