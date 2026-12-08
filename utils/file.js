/**
 * 本地文件工具
 * 微信 chooseAvatar 返回的是临时路径，重启小程序后会失效，
 * 这里保存到本地用户目录，保证头像在本地 mock 模式下可以持久化。
 */

/**
 * 把临时文件保存为持久文件。
 * 保存失败时降级返回原临时路径，不阻塞业务。
 * @param {string} tempFilePath
 * @returns {Promise<string>}
 */
export function persistTempFile(tempFilePath) {
  return new Promise((resolve) => {
    if (!tempFilePath || tempFilePath.indexOf('http') === 0) {
      resolve(tempFilePath || '');
      return;
    }
    try {
      wx.getFileSystemManager().saveFile({
        tempFilePath,
        success: (res) => resolve(res.savedFilePath || tempFilePath),
        fail: () => resolve(tempFilePath),
      });
    } catch (e) {
      resolve(tempFilePath);
    }
  });
}

/** 删除之前保存的头像文件，避免占用本地空间 */
export function removeSavedFile(filePath) {
  if (!filePath || filePath.indexOf('wxfile://') !== 0) return;
  try {
    wx.getFileSystemManager().removeSavedFile({
      filePath,
      fail: () => {},
    });
  } catch (e) {
    /* 忽略删除失败 */
  }
}
