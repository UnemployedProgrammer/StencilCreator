const materialUsage = document.getElementById('materialUsage');
const materialHint = document.getElementById('materialHint');

const hints = {
  pla: "<strong>PLA:</strong> Best for rigid, one-time use models. Easy to print but brittle and sensitive to heat.",
  petg: "<strong>PETG:</strong> Ideal for spray paint stencils. It is chemically resistant to many solvents and flexible enough to sit flush.",
  tpu: "<strong>TPU:</strong> Flexible material. Perfect for stencils that need to wrap around curved objects like cylinders or helmets.",
  abs: "<strong>ABS/ASA:</strong> Durable and heat resistant. Best for industrial applications; requires a heated enclosure."
};

materialUsage.addEventListener('change', () => {
  materialHint.innerHTML = `<strong>Recommendation:</strong> ${hints[materialUsage.value]}`;
});