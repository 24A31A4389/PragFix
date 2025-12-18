-- Make the issue-photos bucket private
UPDATE storage.buckets SET public = false WHERE id = 'issue-photos';

-- Create RLS policy for authenticated users to upload their own photos
CREATE POLICY "Authenticated users can upload photos"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'issue-photos');

-- Create RLS policy for authenticated users to view all issue photos
CREATE POLICY "Authenticated users can view issue photos"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'issue-photos');

-- Create RLS policy for users to delete their own uploads
CREATE POLICY "Users can delete their own uploads"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'issue-photos' AND auth.uid()::text = (storage.foldername(name))[1]);