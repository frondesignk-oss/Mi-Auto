import { registerPlugin } from '@capacitor/core';

const SaveFile = registerPlugin('SaveFilePlugin');

window.MiAutoNative = {
  async exportText(data) {
    await SaveFile.exportText({ content: data, fileName: 'mi-auto-respaldo.txt' });
  },
  async importText() {
    const result = await SaveFile.importText();
    return result.content;
  }
};
