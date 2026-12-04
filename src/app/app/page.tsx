import type { Metadata } from "next";
import AppView from "./AppView";

export const metadata: Metadata = {
  title: "On your phone",
  description: "Put Best in Class on your phone's home screen. It opens full screen like an app, with nothing to download from a store.",
};

export default function AppPage() {
  return <AppView />;
}
