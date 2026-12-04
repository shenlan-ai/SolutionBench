import {
  SolutionTemplateDetailPage,
  SolutionTemplatesPage
} from "./SolutionTemplatesPage";
import { createReactRemote } from "../../src/shared/microfrontend/create-react-remote";
import { RemoteRoute } from "../../src/shared/microfrontend/remote-root";

const remote = createReactRemote(() => (
  <RemoteRoute
    listPath="/solution-templates"
    list={<SolutionTemplatesPage />}
    detail={<SolutionTemplateDetailPage />}
  />
));

export const mount = remote.mount;
export const update = remote.update;
export const unmount = remote.unmount;
export const provider = remote.provider;
