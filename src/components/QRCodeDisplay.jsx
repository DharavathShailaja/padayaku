import { QRCodeCanvas } from "qrcode.react";
import "./QRCodeDisplay.css";

const QRCodeDisplay = ({ dustbin }) => {

    // Generate unique QR code data
    const qrValue = JSON.stringify({
        id: dustbin.id,
        dustbinCode: dustbin.dustbinCode,
        location: dustbin.location
    });

    // Download QR Code as PNG
    const downloadQR = () => {

        const canvas = document.getElementById(`qr-${dustbin.id}`);

        if (!canvas) {
            alert("QR Code not found!");
            return;
        }

        const image = canvas.toDataURL("image/png");

        const link = document.createElement("a");

        link.href = image;
        link.download = `${dustbin.dustbinCode}-QR.png`;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // Print QR Code
    const printQR = () => {

        const canvas = document.getElementById(`qr-${dustbin.id}`);

        if (!canvas) {
            alert("QR Code not found!");
            return;
        }

        const image = canvas.toDataURL("image/png");

        const printWindow = window.open("", "_blank");

        if (!printWindow) {
            alert("Please allow pop-ups to print QR Code.");
            return;
        }

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Dustbin QR Code</title>
                <style>
                    body {
                        text-align: center;
                        font-family: Arial, sans-serif;
                        padding: 30px;
                    }

                    img {
                        width: 200px;
                        height: 200px;
                    }

                    h2 {
                        margin-bottom: 10px;
                    }

                    p {
                        font-size: 16px;
                    }
                </style>
            </head>

            <body>
                <h2>${dustbin.dustbinCode}</h2>

                <img src="${image}" alt="Dustbin QR Code" />

                <p>Location: ${dustbin.location || "Not Available"}</p>
            </body>
            </html>
        `);

        printWindow.document.close();

        printWindow.onload = () => {
            printWindow.print();
        };
    };

    // Display QR Code
    return (
        <div className="qr-container">

            <h3>Dustbin QR Code</h3>

            <QRCodeCanvas
                id={`qr-${dustbin.id}`}
                value={qrValue}
                size={150}
                level="H"
                includeMargin={true}
            />

            <p className="qr-dustbin-code">
                {dustbin.dustbinCode}
            </p>

            <div className="qr-buttons">

                <button
                    type="button"
                    className="qr-download-btn"
                    onClick={downloadQR}
                >
                    Download QR
                </button>

                <button
                    type="button"
                    className="qr-print-btn"
                    onClick={printQR}
                >
                    Print QR
                </button>

            </div>

        </div>
    );
};

export default QRCodeDisplay;