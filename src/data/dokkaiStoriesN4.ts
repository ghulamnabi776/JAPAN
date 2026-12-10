import { buildJftPassages } from "./dokkaiJftBuilder";
import { JFT_N4_EMAILS } from "./jftN4Emails";
import { JFT_N4_EVERYDAY } from "./jftN4Everyday";
import { JFT_N4_FLYERS } from "./jftN4Flyers";
import { JFT_N4_FORMS } from "./jftN4Forms";
import { JFT_N4_NOTICES } from "./jftN4Notices";

export const N4_EXTRA_STORIES = buildJftPassages("N4", [
  ...JFT_N4_NOTICES,
  ...JFT_N4_EMAILS,
  ...JFT_N4_FLYERS,
  ...JFT_N4_EVERYDAY,
  ...JFT_N4_FORMS,
]);
