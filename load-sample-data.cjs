// Load sample data into localStorage
const fs = require('fs');
const path = require('path');

// Read the sample data
const sampleDataPath = path.join(__dirname, 'sample-data.json');
const sampleData = JSON.parse(fs.readFileSync(sampleDataPath, 'utf8'));

// Create an HTML file that will load the data into localStorage
const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <title>Load Sample Data</title>
</head>
<body>
    <h1>Loading sample data...</h1>
    <script>
        // Load sample data into localStorage
        const sampleData = ${JSON.stringify(sampleData)};
        localStorage.setItem('university_requests', JSON.stringify(sampleData));
        
        // Display success message
        document.body.innerHTML = '<h1>Sample data loaded successfully!</h1><p>You can now navigate to the application.</p><p><a href="http://localhost:5000" target="_blank">Go to Application</a></p>';
        
        // Redirect after 2 seconds
        setTimeout(() => {
            window.open('http://localhost:5000', '_blank');
        }, 2000);
    </script>
</body>
</html>
`;

// Write the HTML file
fs.writeFileSync(path.join(__dirname, 'load-data.html'), htmlContent);
console.log('Created load-data.html - open this file in browser to load sample data');
