import { SolutionDetailPage, SolutionsPage } from "./SolutionsPage";
import { createReactRemote } from "../../src/shared/microfrontend/create-react-remote";
import { RemoteRoute } from "../../src/shared/microfrontend/remote-root";

const remote = createReactRemote(() => (
  <RemoteRoute
    listPath="/solutions"
    list={<SolutionsPage />}
    detail={<SolutionDetailPage />}
  />
));

export const mount = remote.mount;
export const update = remote.update;
export const unmount = remote.unmount;
export const provider = remote.provider;
