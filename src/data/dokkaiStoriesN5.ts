import { buildJftPassages } from "./dokkaiJftBuilder";
import { JFT_N5_EMAILS } from "./jftN5Emails";
import { JFT_N5_EVERYDAY } from "./jftN5Everyday";
import { JFT_N5_FLYERS } from "./jftN5Flyers";
import { JFT_N5_FORMS } from "./jftN5Forms";
import { JFT_N5_NOTICES } from "./jftN5Notices";

export const N5_EXTRA_STORIES = buildJftPassages("N4", [
  ...JFT_N5_NOTICES,
  ...JFT_N5_EMAILS,
  ...JFT_N5_FLYERS,
  ...JFT_N5_EVERYDAY,
  ...JFT_N5_FORMS,
]);
