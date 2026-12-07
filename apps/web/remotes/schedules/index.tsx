import { SchedulesPage } from "./SchedulesPage";
import { createReactRemote } from "../../src/shared/microfrontend/create-react-remote";

const remote = createReactRemote(() => <SchedulesPage />);

export const mount = remote.mount;
export const update = remote.update;
export const unmount = remote.unmount;
export const provider = remote.provider;
