// 브라우저에서 Prettier로 JS 코드를 포맷팅하는 래퍼
import prettier from "prettier/standalone";
import * as babel from "prettier/plugins/babel";

export async function formatJavaScript(code: string): Promise<string> {
  const formatted = await prettier.format(code, {
    parser: "babel",
    plugins: [babel],
  });
  return formatted;
}
