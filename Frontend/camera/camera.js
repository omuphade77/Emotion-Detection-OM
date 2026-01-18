const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const btn = document.getElementById("cameraBtn");
const result = document.getElementById("result");

// start camera
navigator.mediaDevices.getUserMedia({ video: true })
  .then(stream => video.srcObject = stream);

// on camera button click
btn.onclick = async () => {
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  canvas.getContext("2d").drawImage(video, 0, 0);

  const blob = await new Promise(resolve =>
    canvas.toBlob(resolve, "image/jpeg")
  );

  const formData = new FormData();
  formData.append("file", blob);

  const response = await fetch("http://127.0.0.1:8000/predict", {
    method: "POST",
    body: formData
  });

  const data = await response.json();
  result.innerText = "Emotion: " + data.emotion;
};
