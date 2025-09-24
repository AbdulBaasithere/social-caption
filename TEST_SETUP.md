# Test Setup Script

This script will help you set up the testing environment for the automated presence features.

## Backend Tests

1. Install required testing dependencies:
   ```bash
   pip install pytest pytest-asyncio pytest-mock httpx
   ```

2. Run backend tests:
   ```bash
   cd backend
   pytest ../tests/test_automated_presence.py -v
   pytest ../tests/test_automated_api.py -v
   ```

## Frontend Tests

1. Install required testing dependencies:
   ```bash
   cd frontend
   npm install --save-dev @testing-library/react @testing-library/jest-dom jest-environment-jsdom
   ```

2. Add test script to package.json:
   ```json
   {
     "scripts": {
       "test": "jest",
       "test:watch": "jest --watch"
     }
   }
   ```

3. Create jest.config.js in frontend directory:
   ```javascript
   module.exports = {
     testEnvironment: 'jsdom',
     setupFilesAfterEnv: ['<rootDir>/src/setupTests.js'],
     moduleNameMapping: {
       '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
       '^axios$': require.resolve('axios')
     },
     testPathIgnorePatterns: [
       '<rootDir>/node_modules/',
       '<rootDir>/build/'
     ]
   };
   ```

4. Create src/setupTests.js:
   ```javascript
   import '@testing-library/jest-dom';
   ```

5. Run frontend tests:
   ```bash
   npm test
   ```