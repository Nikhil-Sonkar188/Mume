interface DownloadOptions {
  url: string;
  fileName: string;
  onProgress?: (progress: number) => void;
}

interface DownloadResult {
  success: boolean;
  filePath?: string;
  error?: string;
}

// Simple download manager using built-in fetch with progress tracking
class DownloadManager {
  private static instance: DownloadManager;
  private downloadsDir = `${require('expo-file-system').documentDirectory}downloads`;
  private downloadTasks: Map<string, AbortController> = new Map();

  private constructor() {
    this.initializeDownloadsDir();
  }

  static getInstance(): DownloadManager {
    if (!DownloadManager.instance) {
      DownloadManager.instance = new DownloadManager();
    }
    return DownloadManager.instance;
  }

  private async initializeDownloadsDir(): Promise<void> {
    try {
      const FileSystem = require('expo-file-system');
      const dirInfo = await FileSystem.getInfoAsync(this.downloadsDir);
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(this.downloadsDir, { intermediates: true });
        console.log('[DownloadManager] Created downloads directory:', this.downloadsDir);
      }
    } catch (error) {
      console.error('[DownloadManager] Error creating downloads directory:', error);
    }
  }

  async download(options: DownloadOptions): Promise<DownloadResult> {
    const { url, fileName, onProgress } = options;
    
    if (!url) {
      return { success: false, error: 'No URL provided for download' };
    }

    try {
      const FileSystem = require('expo-file-system');
      
      // Ensure downloads directory exists
      await this.initializeDownloadsDir();

      const filePath = `${this.downloadsDir}/${fileName}`;
      
      console.log('[DownloadManager] Starting download:', {
        url: url.substring(0, 50) + '...',
        fileName,
        filePath
      });

      // Create a resumable download with progress tracking
      const downloadResumable = FileSystem.createDownloadResumable(
        url,
        filePath,
        {},
        (downloadProgress: any) => {
          const progress = downloadProgress.totalBytesExpectedToWrite > 0
            ? Math.round((downloadProgress.totalBytesWritten / downloadProgress.totalBytesExpectedToWrite) * 100)
            : 0;
          
          console.log(`[DownloadManager] Download progress for ${fileName}: ${progress}%`);
          onProgress?.(progress);
        }
      );

      // Store abort controller for this download
      const abortController = new AbortController();
      this.downloadTasks.set(fileName, abortController);

      const downloadResult = await downloadResumable.downloadAsync();

      if (downloadResult && downloadResult.status === 200) {
        console.log('[DownloadManager] Download completed:', filePath);
        
        // Call progress callback with 100%
        onProgress?.(100);
        
        // Clean up task
        this.downloadTasks.delete(fileName);
        
        return {
          success: true,
          filePath: downloadResult.uri
        };
      } else {
        return {
          success: false,
          error: `Download failed with status ${downloadResult?.status}`
        };
      }
    } catch (error: any) {
      console.error('[DownloadManager] Download error:', error);
      this.downloadTasks.delete(fileName);
      
      return {
        success: false,
        error: error.message || 'Download error'
      };
    }
  }

  async cancelDownload(fileName: string): Promise<void> {
    const abortController = this.downloadTasks.get(fileName);
    if (abortController) {
      abortController.abort();
      this.downloadTasks.delete(fileName);
      console.log('[DownloadManager] Download cancelled:', fileName);
    }
  }

  async deleteDownload(filePath: string): Promise<boolean> {
    try {
      const FileSystem = require('expo-file-system');
      const fileInfo = await FileSystem.getInfoAsync(filePath);
      if (fileInfo.exists) {
        await FileSystem.deleteAsync(filePath);
        console.log('[DownloadManager] Deleted file:', filePath);
        return true;
      }
      return false;
    } catch (error) {
      console.error('[DownloadManager] Error deleting file:', error);
      return false;
    }
  }

  async checkFileExists(filePath: string): Promise<boolean> {
    try {
      const FileSystem = require('expo-file-system');
      const fileInfo = await FileSystem.getInfoAsync(filePath);
      return fileInfo.exists;
    } catch (error) {
      return false;
    }
  }

  async getFileSize(filePath: string): Promise<number> {
    try {
      const FileSystem = require('expo-file-system');
      const fileInfo = await FileSystem.getInfoAsync(filePath, { size: true });
      return (fileInfo as any).size || 0;
    } catch (error) {
      return 0;
    }
  }

  getDownloadsDirectory(): string {
    return this.downloadsDir;
  }
}

export default DownloadManager;
