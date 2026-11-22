-- Límite de 4 MB y solo PDF, Word o imagen en el bucket de CVs
update storage.buckets
set file_size_limit = 4194304,
    allowed_mime_types = array[
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/jpeg',
      'image/png'
    ]
where id = 'cvs';
