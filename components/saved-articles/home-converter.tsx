"use client";

import { Converter } from "@/components/page-markdown/converter";
import { SaveButton } from "@/components/saved-articles/save-button";

/** 변환 화면에 저장 버튼을 조합한다. */
export function HomeConverter({ loggedIn }: { loggedIn: boolean }) {
  return <Converter resultActions={(result) => <SaveButton result={result} loggedIn={loggedIn} />} />;
}
