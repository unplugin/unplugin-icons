import { promises as fsPromises } from 'node:fs'

updatePackageJson()

async function updatePackageJson() {
  const filename = './package.json'
  try {
    const contents = await fsPromises.readFile(filename, { encoding: 'utf-8' })
    const updatedContent = contents.replaceAll(
      'link:../..',
      'latest',
    ).replaceAll(
      'catalog:',
      'latest',
    )
    await fsPromises.writeFile(filename, updatedContent)
  }
  catch (err) {
    console.error(err)
  }
}
