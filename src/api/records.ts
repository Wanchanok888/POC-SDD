import { supabase } from '@/lib/supabase'
import type { Record, InsertRecord, UpdateRecord } from '@/types/database'

export const recordsApi = {
  // Get all records ordered by position (for drag and drop)
  getRecords: async (): Promise<Record[]> => {
    const { data, error } = await supabase
      .from('records')
      .select('*')
      .order('position', { ascending: true })
      .order('created_at', { ascending: false }) // Secondary sort for records with same position

    if (error) {
      throw new Error(`Error fetching records: ${error.message}`)
    }

    return data || []
  },

  // Get single record by ID
  getRecord: async (id: string): Promise<Record> => {
    const { data, error } = await supabase
      .from('records')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      throw new Error(`Error fetching record: ${error.message}`)
    }

    return data
  },

  // Create new record
  createRecord: async (record: InsertRecord): Promise<Record> => {
    const { data, error } = await supabase
      .from('records')
      .insert(record)
      .select()
      .single()

    if (error) {
      throw new Error(`Error creating record: ${error.message}`)
    }

    return data
  },

  // Update existing record
  updateRecord: async (id: string, updates: UpdateRecord): Promise<Record> => {
    const { data, error } = await supabase
      .from('records')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      throw new Error(`Error updating record: ${error.message}`)
    }

    return data
  },

  // Delete record and associated audio files
  deleteRecord: async (id: string): Promise<void> => {
    try {
      // First verify the record exists and user has access to it
      // This will respect RLS policies if enabled
      const { data: record, error: fetchError } = await supabase
        .from('records')
        .select('id')
        .eq('id', id)
        .single()

      if (fetchError) {
        if (fetchError.code === 'PGRST116') {
          throw new Error('Record not found or you do not have permission to delete it')
        }
        throw new Error(`Error fetching record for deletion: ${fetchError.message}`)
      }

      if (!record) {
        throw new Error('Record not found or access denied')
      }

      // Delete all audio files associated with this record
      try {
        // List all files in the record's folder
        const { data: files, error: listError } = await supabase.storage
          .from('audio-files')
          .list(id)

        if (listError) {
          console.warn('Failed to list audio files for deletion:', listError)
        } else if (files && files.length > 0) {
          // Delete all files in the record's folder
          const filePaths = files.map(file => `${id}/${file.name}`)
          const { error: deleteFilesError } = await supabase.storage
            .from('audio-files')
            .remove(filePaths)

          if (deleteFilesError) {
            console.warn('Failed to delete some audio files:', deleteFilesError)
          }
        }
      } catch (audioDeleteError) {
        // Log audio deletion error but don't prevent record deletion
        console.warn('Failed to delete audio files:', audioDeleteError)
      }

      // Delete the record from database
      const { error: deleteError } = await supabase
        .from('records')
        .delete()
        .eq('id', id)

      if (deleteError) {
        throw new Error(`Error deleting record: ${deleteError.message}`)
      }

    } catch (error) {
      // Re-throw the error to be handled by the calling code
      throw error
    }
  },

  // Reorder records after drag and drop
  reorderRecords: async (movedRecordId: string, newPosition: number): Promise<void> => {
    const { error } = await supabase.rpc('reorder_records', {
      moved_record_id: movedRecordId,
      new_position: newPosition
    })

    if (error) {
      throw new Error(`Error reordering records: ${error.message}`)
    }
  },

}