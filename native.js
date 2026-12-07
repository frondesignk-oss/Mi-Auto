import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { FilePicker } from '@capawesome/capacitor-file-picker';

window.MiAutoNative = {
  async exportText(data) {
    const saved = await Filesystem.writeFile({
      path: 'mi-auto-respaldo.txt',
      data,
      directory: Directory.Cache,
      encoding: Encoding.UTF8
    });
    await Share.share({
      title: 'Respaldo de Mi Auto',
      files: [saved.uri],
      dialogTitle: 'Exportar respaldo'
    });
  },
  async importText() {
    const result = await FilePicker.pickFiles({
      types: ['text/plain', 'application/octet-stream'],
      limit: 1,
      readData: true
    });
    const file = result.files && result.files[0];
    if (!file || !file.data) throw new Error('No se pudo leer el archivo seleccionado.');
    const binary = atob(file.data);
    const bytes = Uint8Array.from(binary, ch => ch.charCodeAt(0));
    return new TextDecoder('utf-8').decode(bytes);
  }
};
