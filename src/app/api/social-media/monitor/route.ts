import { NextRequest, NextResponse } from 'next/server';
import { spawn } from 'child_process';
import path from 'path';

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const { keywords } = await request.json();
    
    // Path to Python script
    const pythonScriptPath = path.join(process.cwd(), 'python-services', 'social_media_monitor.py');
    
    // Prepare arguments
    const args = keywords ? [keywords.join(',')] : [];
    
    return new Promise<NextResponse>((resolve) => {
      const pythonProcess = spawn('python', [pythonScriptPath, ...args]);
      
      let output = '';
      let errorOutput = '';
      
      pythonProcess.stdout.on('data', (data) => {
        output += data.toString();
      });
      
      pythonProcess.stderr.on('data', (data) => {
        errorOutput += data.toString();
      });
      
      pythonProcess.on('close', (code) => {
        if (code === 0) {
          try {
            // Extract JSON from Python output (last JSON object)
            const jsonMatch = output.match(/\{[\s\S]*\}(?=\s*$)/);
            if (jsonMatch) {
              const result = JSON.parse(jsonMatch[0]);
              resolve(NextResponse.json(result));
            } else {
              resolve(NextResponse.json({
                success: false,
                message: 'No valid JSON output from Python script',
                rawOutput: output
              }));
            }
          } catch (parseError) {
            resolve(NextResponse.json({
              success: false,
              message: 'Failed to parse Python script output',
              error: parseError,
              rawOutput: output
            }));
          }
        } else {
          resolve(NextResponse.json({
            success: false,
            message: 'Python script execution failed',
            error: errorOutput,
            code
          }, { status: 500 }));
        }
      });
      
      // Set timeout
      setTimeout(() => {
        pythonProcess.kill();
        resolve(NextResponse.json({
          success: false,
          message: 'Python script execution timed out'
        }, { status: 408 }));
      }, 120000); // 2 minutes timeout
    });
    
  } catch (error) {
    console.error('Social media monitoring error:', error);
    return NextResponse.json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    message: 'Social Media Monitor API',
    endpoints: {
      POST: '/api/social-media/monitor - Monitor social media with optional keywords',
    },
    usage: {
      method: 'POST',
      body: {
        keywords: ['optional', 'array', 'of', 'keywords']
      }
    }
  });
}
