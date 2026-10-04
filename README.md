# PowerHR

# PowerHR-Client

## Getting started

### Clone the Repository

To clone the repository, use the following command:

```sh
git clone https://github.com/UTMPowerHR/PowerHR-Client.git
cd powerhr-client
```

### Install Dependencies

To install the necessary dependencies, run:

```sh
npm install
```

### Environment Variables

Ensure you have a `.env` file in the root directory of your project with the necessary environment variables. Here is an example of what the `.env` file might look like:

```env
# Example .env file
VITE_API_URL = your_backend_api
```

### Run the Application in Development

To start the application in development mode, use:

```sh
npm run dev
```

Once the application in runnning, you can open your browser and navigate to
`http://localhost:5173` to access the application.

## Login Contract Checks

Web login posts email/password to `/auth/login` and consumes `{ user, token }`.
Error formatting covers rejected credentials, inactive accounts, validation,
network failures, timeouts and rate limiting without displaying internal errors.

```powershell
node --test test/loginError.test.js
npm run build
```

These checks do not certify browser login/logout, session cleanup or authorization.
Only README Markdown belongs in this repository; project reports remain in the
parent workspace outside Git repositories.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---
