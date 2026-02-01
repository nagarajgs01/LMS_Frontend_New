import {defineConfig} from 'i18next-cli';
import fs from "fs";

function getValidDirectories(basePath: string, options: {
  startsWithUpperCase?: boolean;
  endsWith?: string
}) {
  const {startsWithUpperCase = true, endsWith = undefined} = options;
  
  if (!fs.existsSync(basePath)) {
    return [];
  }
  
  return fs.readdirSync(basePath, {withFileTypes: true})
    .filter(dirent => dirent.isDirectory())
    .map(dirent => dirent.name)
    .filter(dirName => {
      if (startsWithUpperCase && !/^[A-Z]/.test(dirName)) {
        return false;
      }
      return !(endsWith && !dirName.endsWith(endsWith));
    });
}

// const componentDirs = getValidDirectories('src/components', {
//   startsWithUpperCase: true
// });

const pageDirs = getValidDirectories('src/pages', {
  startsWithUpperCase: true,
  endsWith: 'Page'
});

export default defineConfig({
  locales: [
    "en",
    "zh-cn"
  ],
  extract: {
    input: [
      ...pageDirs.map(dir => `src/pages/${dir}/**/*.{ts,tsx}`)
    ],
    output: 'public/locales/{{language}}/{{namespace}}.json',
    outputFormat: 'json5',
    defaultNS: "common",
    keySeparator: ".",
    nsSeparator: ":",
    contextSeparator: "_",
    functions: [
      "t",
      "*.t"
    ],
    transComponents: [
      "Trans"
    ]
  },
  types: {
    input: [
      "locales/{{language}}/{{namespace}}.json"
    ],
    output: "src/types/i18next.d.ts"
  }
});