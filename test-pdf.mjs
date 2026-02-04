import { PDFPrintService } from '../src/services/pdfPrintService';

// Test the PDF generation functionality
async function testPDFGeneration() {
    console.log('Testing PDF generation...');
    
    try {
        // Test calibration PDF
        console.log('Generating calibration PDF...');
        const calibrationPDF = await PDFPrintService.createCalibrationPDF();
        console.log('✓ Calibration PDF generated successfully:', calibrationPDF.length, 'bytes');
        
        // Test lottery slip PDF with sample combinations
        console.log('Generating lottery slip PDF...');
        const sampleCombinations = [
            [1, 2, 3, 4, 5, 10],     // First combination
            [10, 15, 20, 25, 30, 5], // Second combination
            [7, 14, 21, 28, 35, 15], // Third combination
        ];
        
        const lotteryPDF = await PDFPrintService.createLotterySlipPDF(sampleCombinations);
        console.log('✓ Lottery slip PDF generated successfully:', lotteryPDF.length, 'bytes');
        
        console.log('All tests passed! 🎉');
        
    } catch (error) {
        console.error('❌ Test failed:', error);
    }
}

// Only run test if this file is executed directly
if (typeof window === 'undefined') {
    testPDFGeneration();
}

export { testPDFGeneration };
