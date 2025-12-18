export type SyncType = 'full' | 'incremental' | 'manual' | 'scheduled';
export type SyncStatus = 'success' | 'failed' | 'in_progress' | 'partial';

export interface VendorSyncHistory {
  id: string;
  vendor_id: string;
  sync_type: SyncType;
  sync_status: SyncStatus;
  devices_synced: number;
  parameters_synced: number;
  data_points_synced: number;
  started_at: Date;
  completed_at?: Date;
  duration_ms?: number;
  error_code?: string;
  error_message?: string;
  error_details?: any;
  sync_trigger?: string;
  sync_config_version?: number;
}

export interface SyncMetrics {
  total_syncs: number;
  successful_syncs: number;
  failed_syncs: number;
  average_duration_ms: number;
  last_sync_at?: Date;
  vendors_with_errors: string[];
}

export interface CreateSyncRecord {
  vendor_id: string;
  sync_type: SyncType;
  sync_status: SyncStatus;
  sync_trigger?: string;
  sync_config_version?: number;
}

export interface UpdateSyncRecord {
  sync_status: SyncStatus;
  devices_synced?: number;
  parameters_synced?: number;
  data_points_synced?: number;
  completed_at?: Date;
  error_code?: string;
  error_message?: string;
  error_details?: any;
}

// Helper functions
export const calculateSyncDuration = (startedAt: Date, completedAt?: Date): number | null => {
  if (!completedAt) return null;
  return completedAt.getTime() - startedAt.getTime();
};

export const isSyncSuccessful = (status: SyncStatus): boolean => {
  return status === 'success' || status === 'partial';
};

export const formatSyncError = (error: any): string => {
  if (typeof error === 'string') return error;
  if (error?.message) return error.message;
  return 'Unknown sync error';
};