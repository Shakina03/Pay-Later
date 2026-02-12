#!/usr/bin/env python3
"""
Backend server runner script
"""

import sys
import os
import subprocess

# Add backend to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend'))

def main():
    print("🚀 Starting LazyPayLater Backend Server...")
    print("=" * 50)
    
    try:
        # Get port from command line or environment
        port = 8000
        if len(sys.argv) > 1:
            try:
                port = int(sys.argv[1])
            except ValueError:
                pass
        else:
            port = int(os.environ.get("PORT", 8000))

        # Change to backend directory
        backend_dir = os.path.join(os.path.dirname(__file__), 'backend')
        os.chdir(backend_dir)
        
        # Start the server
        print(f"📍 Starting server on http://127.0.0.1:{port}")
        print(f"📚 API Documentation: http://127.0.0.1:{port}/docs")
        print("=" * 50)
        
        # Run uvicorn directly
        subprocess.run([
            sys.executable, '-m', 'uvicorn', 
            'main:app', 
            '--host', '127.0.0.1', 
            '--port', str(port),
            '--reload'
        ])

        
    except KeyboardInterrupt:
        print("\n🛑 Server stopped by user")
    except Exception as e:
        print(f"❌ Error starting server: {e}")
        return 1
    
    return 0

if __name__ == "__main__":
    exit(main())





