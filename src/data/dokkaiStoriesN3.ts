import { buildJftPassages } from "./dokkaiJftBuilder";
import { JFT_N3_EMAILS } from "./jftN3Emails";
import { JFT_N3_EVERYDAY } from "./jftN3Everyday";
import { JFT_N3_FLYERS } from "./jftN3Flyers";
import { JFT_N3_FORMS } from "./jftN3Forms";
import { JFT_N3_NOTICES } from "./jftN3Notices";

export const N3_EXTRA_STORIES = buildJftPassages("N4", [
  ...JFT_N3_NOTICES,
  ...JFT_N3_EMAILS,
  ...JFT_N3_FLYERS,
  ...JFT_N3_EVERYDAY,
  ...JFT_N3_FORMS,
]);
