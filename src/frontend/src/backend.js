// Stub backend module for no-backend scenario
// All data is simulated in the frontend using mock data

export class ExternalBlob {
  constructor() {
    this._bytes = undefined;
    this._url = undefined;
    this.onProgress = undefined;
  }

  static fromURL(url) {
    const b = new ExternalBlob();
    b._url = url;
    return b;
  }

  async getBytes() {
    if (this._bytes) return this._bytes;
    if (this._url) {
      const res = await fetch(this._url);
      const buf = await res.arrayBuffer();
      return new Uint8Array(buf);
    }
    return new Uint8Array();
  }
}

export function createActor(_canisterId, _uploadFile, _downloadFile, _options) {
  return {
    _initializeAccessControlWithSecret: async () => {},
  };
}
