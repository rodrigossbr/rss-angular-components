const fs = require('fs');
const path = require('path');

const libName = process.argv[2] || 'rss-state-store';
const rootDir = path.resolve(__dirname, '..');
const libDir = path.join(rootDir, 'projects', libName);
const libPackageJsonPath = path.join(libDir, 'package.json');

const readmePaths = [
  path.join(rootDir, 'README.md'),
  path.join(rootDir, 'README.pt-br.md'),
  path.join(libDir, 'README.md'),
  path.join(libDir, 'README.pt-br.md'),
];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

try {
  const libPackageJson = JSON.parse(fs.readFileSync(libPackageJsonPath, 'utf8'));
  const libVersion = libPackageJson.version;
  const packageName = libPackageJson.name;

  const updateReadmeFile = (filePath, version) => {
    if (!fs.existsSync(filePath)) {
      return;
    }

    let readmeContent = fs.readFileSync(filePath, 'utf8');
    let updated = false;

    if (
      filePath === path.join(rootDir, 'README.md') ||
      filePath === path.join(rootDir, 'README.pt-br.md')
    ) {
      const libVersionRegex = new RegExp(
        `(\\| (?:\\[\\*\\*\`${escapeRegex(libName)}\`\\*\\*\\]\\([^)]+\\)|\\*\\*\`${escapeRegex(libName)}\`\\*\\*) \\| \`)(\\d+\\.\\d+\\.\\d+)(\` \\|)`,
        'g',
      );
      if (readmeContent.match(libVersionRegex)) {
        readmeContent = readmeContent.replace(libVersionRegex, `$1${version}$3`);
        updated = true;
      }
    } else if (filePath.includes(path.join('projects', libName))) {
      const badgeRegex =
        /!\[npm version\]\(https:\/\/img\.shields\.io\/badge\/version-(\d+\.\d+\.\d+)-blue(\?[^)]*)?\)/;
      const titleRegex = new RegExp(`^(# ${escapeRegex(packageName)}.*)`, 'm');

      if (readmeContent.match(badgeRegex)) {
        readmeContent = readmeContent.replace(
          badgeRegex,
          (_match, _prevVersion, query = '') =>
            `![npm version](https://img.shields.io/badge/version-${version}-blue${query})`,
        );
        updated = true;
      } else if (readmeContent.match(titleRegex)) {
        readmeContent = readmeContent.replace(
          titleRegex,
          `$1\n\n![npm version](https://img.shields.io/badge/version-${version}-blue?style=flat-square)`,
        );
        updated = true;
      }
    }

    if (updated) {
      fs.writeFileSync(filePath, readmeContent, 'utf8');
      console.log(`${path.basename(filePath)} updated with ${libName} version: ${version}`);
    } else {
      console.warn(
        `Could not find a suitable place to update ${libName} version in ${path.basename(filePath)}.`,
      );
    }
  };

  readmePaths.forEach((filePath) => updateReadmeFile(filePath, libVersion));
} catch (error) {
  console.error('Error updating README versions:', error);
  process.exit(1);
}
