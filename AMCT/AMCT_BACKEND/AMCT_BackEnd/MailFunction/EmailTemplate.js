const generateEmailTemplate = (
  compImage,
  compName,
  verifydescription,
  extraContent = "",
  subadminPassword = ""
) => `
<main style="text-align: center; border:0px solid #bc9018; max-width: 500px; margin: 0 auto;">
  <p style="text-align: center;">
    <img src="${compImage}" style="width: 70px;" alt="Company Image" />
  </p>
  <h2 style="text-align: center;">${compName}</h2>
  <p style="text-align: center;">${verifydescription}</p>
  ${extraContent} 
  <p style="text-align: center;"> ${subadminPassword}</p>

</main>
`;

module.exports = generateEmailTemplate;