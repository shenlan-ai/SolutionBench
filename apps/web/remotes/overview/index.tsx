import { OverviewPage } from "./OverviewPage";
import { createReactRemote } from "../../src/shared/microfrontend/create-react-remote";

const remote = createReactRemote(() => <OverviewPage />);

export const mount = remote.mount;
export const update = remote.update;
export const unmount = remote.unmount;
export const provider = remote.provider;
