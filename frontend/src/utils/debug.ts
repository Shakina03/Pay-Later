// Debug utility for testing API calls
export const testTransactionAPI = async () => {
  try {
    console.log('Testing transaction API...');
    
    // Test login first
    const loginResponse = await fetch('/api/users/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: 'username=Dolly&password=test123'
    });
    
    if (!loginResponse.ok) {
      throw new Error(`Login failed: ${loginResponse.status}`);
    }
    
    const loginData = await loginResponse.json();
    console.log('Login successful:', loginData);
    
    const token = loginData.access_token;
    
    // Test transaction creation
    const transactionResponse = await fetch('/api/transactions/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        merchant_id: 1,
        amount: 25.0
      })
    });
    
    if (!transactionResponse.ok) {
      const errorText = await transactionResponse.text();
      throw new Error(`Transaction failed: ${transactionResponse.status} - ${errorText}`);
    }
    
    const transactionData = await transactionResponse.json();
    console.log('Transaction created successfully:', transactionData);
    
    return transactionData;
  } catch (error) {
    console.error('API test failed:', error);
    throw error;
  }
};

// Make it available globally for testing
(window as any).testTransactionAPI = testTransactionAPI;
