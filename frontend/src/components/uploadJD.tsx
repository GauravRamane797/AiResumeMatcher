interface Props {
  onSelect: (file: File) => void;
}

export default function UploadJD({ onSelect }: Props) {
  return (
    <div className="upload-card">
      <h3>Upload Job Description</h3>
      <input
        type="file"
        accept=".pdf,.txt"
        className="upload-input"
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) onSelect(e.target.files[0]);
        }}
      />
    </div>
  );
}
