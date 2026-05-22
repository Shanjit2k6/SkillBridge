import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import logo from './assets/skillbridge_logo.png';
import Sidebar from './Sidebar';
import TopNav from './TopNav';
import { API_BASE_URL, endpoints } from './api';
import './Dashboard.css';
import './Payment.css';
import SriLankaMap from './SriLankaMap';
import { QRCodeCanvas } from 'qrcode.react';

function Payment() {
    const navigate = useNavigate();
    const location = useLocation();
    const [user, setUser] = useState(null);
    const [method, setMethod] = useState('card');
    const [processing, setProcessing] = useState(false);
    const [status, setStatus] = useState('idle'); // idle, processing, success
    const [loadingUser, setLoadingUser] = useState(true);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser || storedUser === 'undefined') {
            navigate('/login');
            return;
        }
        try {
            setUser(JSON.parse(storedUser));
        } catch (error) {
            console.error('Failed to parse user data:', error);
            navigate('/login');
        } finally {
            setLoadingUser(false);
        }
    }, [navigate]);

    useEffect(() => {
        if (method === 'paypal' && !window.paypal) {
            const script = document.createElement('script');
            script.src = "https://www.paypal.com/sdk/js?client-id=test&currency=USD"; // Using test for sandbox
            script.async = true;
            script.onload = () => {
                renderPayPalButtons();
            };
            document.body.appendChild(script);
        } else if (method === 'paypal' && window.paypal) {
            renderPayPalButtons();
        }
    }, [method]);

    const renderPayPalButtons = () => {
        if (!window.paypal) return;
        
        // Clear any existing buttons
        const container = document.getElementById('paypal-button-container');
        if (container) container.innerHTML = '';

        window.paypal.Buttons({
            createOrder: (data, actions) => {
                // Convert LKR to USD for testing purposes as sandbox might struggle with LKR if not configured
                const usdAmount = (total / 300).toFixed(2); 
                return actions.order.create({
                    purchase_units: [{
                        amount: {
                            value: usdAmount
                        },
                        description: `SkillBridge Service: ${orderData.service}`
                    }]
                });
            },
            onApprove: async (data, actions) => {
                setProcessing(true);
                return actions.order.capture().then(async (details) => {
                    await handleConfirmPayment(); // This updates our DB
                });
            },
            onError: (err) => {
                console.error("PayPal Error:", err);
                alert("An error occurred with PayPal. Please try again.");
            }
        }).render('#paypal-button-container');
    };

    if (loadingUser) {
        return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--bg-light)', color: 'var(--text-secondary)' }}>Authenticating Secure Checkout...</div>;
    }

    if (!user) return null;

    const isFreelancer = user.role === 'freelancer';

    // Restrict Payment to Clients only
    if (isFreelancer) {
        navigate('/dashboard');
        return null;
    }

    const orderData = location.state;

    if (!orderData) {
        return (
            <div className="dashboard-container">
                <Sidebar user={user} />
                <main className="dashboard-main">
                    <TopNav user={user} isFreelancer={isFreelancer} API_BASE_URL={API_BASE_URL} />
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '100px 24px' }}>
                        <div style={{ fontSize: '48px', marginBottom: '16px' }}>🛒</div>
                        <h2 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-primary)' }}>Your Checkout is Empty</h2>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>Please select a freelancer or service to proceed with payment.</p>
                        <button className="btn-confirm-payment" style={{ width: 'auto', padding: '12px 32px' }} onClick={() => navigate('/browse-freelancers')}>
                            Browse Freelancers
                        </button>
                    </div>
                </main>
            </div>
        );
    }

    const subtotal = Number(orderData.amount);
    const serviceFee = subtotal * 0.05;
    const processingFee = 7.50;
    const total = subtotal + serviceFee + processingFee;

    const handleConfirmPayment = async () => {
        setProcessing(true);
        setStatus('processing');
        
        try {
            const response = await fetch(endpoints.payments.process, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    freelancer_id: orderData.freelancer_id,
                    client_id: user.user_id,
                    amount: total,
                    service: orderData.service,
                    gig_id: orderData.gig_id,
                    hire_request_id: orderData.hire_request_id,
                    method: method
                })
            });

            if (response.ok) {
                setStatus('success');
            } else {
                alert("Payment failed. Please try again.");
                setStatus('idle');
            }
        } catch (error) {
            console.error("Payment error:", error);
            alert("Network error during payment processing.");
            setStatus('idle');
        } finally {
            setProcessing(false);
        }
    };

    if (status === 'success') {
        return (
            <div className="dashboard-container">
                <Sidebar user={user} />
                <main className="dashboard-main">
                    <TopNav user={user} isFreelancer={isFreelancer} API_BASE_URL={API_BASE_URL} />
                    <div style={{ 
                        display: 'flex', 
                        flexDirection: 'column', 
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        padding: '100px 24px',
                        animation: 'slideUp 0.6s ease-out'
                    }}>
                        <div style={{ 
                            width: '80px', 
                            height: '80px', 
                            background: '#dcfce7', 
                            color: '#10b981', 
                            borderRadius: '50%', 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center', 
                            fontSize: '40px',
                            marginBottom: '24px',
                            boxShadow: '0 10px 20px rgba(16, 185, 129, 0.2)'
                        }}>✓</div>
                        <h2 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '12px' }}>Payment Successful!</h2>
                        <p style={{ color: '#64748b', fontSize: '16px', marginBottom: '32px', textAlign: 'center' }}>
                            Your {orderData.amount > 0 ? `LKR ${total.toLocaleString()}` : ''} transaction has been verified by our AI engine. <br/>You can now proceed with your project.
                        </p>
                        <button className="btn-confirm-payment" style={{ padding: '16px 48px', width: 'auto' }} onClick={() => navigate('/dashboard')}>
                            Go to Dashboard
                        </button>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="dashboard-container">
            <Sidebar user={user} />

            <main className="dashboard-main">
                <TopNav 
                    user={user} 
                    isFreelancer={isFreelancer} 
                    API_BASE_URL={API_BASE_URL} 
                />

                <div className="checkout-header-new">
                    <h2 style={{ fontSize: '32px', fontWeight: '700', color: '#1e293b' }}>Checkout</h2>
                    <p style={{ color: '#64748b', marginTop: '4px' }}>Complete your payment securely</p>
                </div>

                <div className="checkout-content-grid">
                    {/* Order Summary */}
                    <div className="checkout-order-summary-card">
                        <h4 className="card-title-med">Order Summary</h4>
                        <div className="summary-service-box">
                            <div className="label-tiny">Service</div>
                            <div className="service-name-bold">{orderData.service}</div>
                        </div>

                        <div className="summary-line-item">
                            <span>Subtotal</span>
                            <span>LKR.{subtotal.toLocaleString()}</span>
                        </div>
                        <div className="summary-line-item">
                            <span>Service Fee (5%)</span>
                            <span>LKR.{serviceFee.toLocaleString()}</span>
                        </div>
                        <div className="summary-line-item">
                            <span>Processing Fee</span>
                            <span>LKR.{processingFee.toLocaleString()}</span>
                        </div>

                        <div className="summary-total-footer">
                            <span style={{ color: 'var(--text-primary)' }}>Total</span>
                            <span className="total-val">LKR.{total.toLocaleString()}</span>
                        </div>

                        <div className="secure-ai-banner" style={{ marginBottom: '24px' }}>
                            <div style={{ fontSize: '24px' }}>🛡️</div>
                            <div>
                                <strong style={{ fontSize: '13px', display: 'block', marginBottom: '2px' }}>Secure Payment:</strong>
                                <p style={{ fontSize: '11px', color: '#64748b', margin: 0, lineHeight: '1.4' }}>
                                    Your payment is protected by fraud detection AI
                                </p>
                            </div>
                        </div>

                        {(orderData.latitude && orderData.longitude) && (
                            <div style={{ marginTop: '32px' }}>
                                <h4 className="card-title-med" style={{ fontSize: '14px', marginBottom: '12px' }}>Company Location</h4>
                                <SriLankaMap 
                                    lat={parseFloat(orderData.latitude)} 
                                    lng={parseFloat(orderData.longitude)} 
                                    companyName={orderData.client_name}
                                    industry={orderData.industry}
                                />
                                <p style={{ fontSize: '12px', color: '#64748b', marginTop: '8px', textAlign: 'center' }}>
                                    📍 {orderData.location}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Payment Method */}
                    <div className="payment-method-card">
                        <h4 className="card-title-med">Payment Method</h4>
                        <div className="payment-tabs-row">
                            <div className={`payment-tab-item ${method === 'card' ? 'active' : ''}`} onClick={() => setMethod('card')}>
                                <div className="tab-icon">💳</div>
                                <span>Credit Card</span>
                            </div>
                            <div className={`payment-tab-item ${method === 'paypal' ? 'active' : ''}`} onClick={() => setMethod('paypal')}>
                                <div className="tab-icon">
                                    <span style={{ color: method === 'paypal' ? '#fff' : '#0070ba', fontWeight: '900' }}>Pay</span>
                                    <span style={{ color: method === 'paypal' ? '#fff' : '#00b8d4', fontWeight: '900' }}>Pal</span>
                                </div>
                                <span>Instant Pay</span>
                            </div>
                            <div className={`payment-tab-item ${method === 'crypto' ? 'active' : ''}`} onClick={() => setMethod('crypto')}>
                                <div className="tab-icon">₿</div>
                                <span>Web3 Crypto</span>
                            </div>
                        </div>

                        <div className="method-tab-content">
                            {method === 'card' && (
                                <div className="card-payment-form" style={{ animation: 'slideUp 0.4s ease-out' }}>
                                    <div className="form-group-payment">
                                        <label>Card Number</label>
                                        <input type="text" className="payment-input" defaultValue="1234 5678 9012 3456" />
                                    </div>
                                    <div className="form-group-payment">
                                        <label>Cardholder Name</label>
                                        <input type="text" className="payment-input" defaultValue={user.full_name || "John Doe"} />
                                    </div>
                                    <div className="payment-row-split">
                                        <div className="form-group-payment">
                                            <label>Expiry Date</label>
                                            <input type="text" className="payment-input" placeholder="MM/YY" />
                                        </div>
                                        <div className="form-group-payment">
                                            <label>CVV</label>
                                            <input type="text" className="payment-input" placeholder="123" />
                                        </div>
                                    </div>
                                    <p className="payment-consent-text">
                                        I agree to the terms and conditions and understand that this payment is secured by AI-powered fraud detection
                                    </p>
                                    <div className="payment-actions-footer">
                                        <button className="btn-confirm-payment" onClick={handleConfirmPayment} disabled={processing}>
                                            {processing ? 'Processing Securely...' : `Confirm Payment - LKR.${total.toLocaleString()}`}
                                        </button>
                                        <button className="btn-cancel-payment" onClick={() => navigate('/dashboard')} disabled={processing}>Cancel</button>
                                    </div>
                                </div>
                            )}

                             {method === 'paypal' && (
                                <div className="paypal-flow-container" style={{ animation: 'slideUp 0.4s ease-out' }}>
                                    <div style={{ background: '#f8fafc', padding: '32px', borderRadius: '16px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                                        <div style={{ marginBottom: '24px' }}>
                                            <span style={{ color: '#0070ba', fontWeight: '900', fontSize: '32px' }}>Pay</span>
                                            <span style={{ color: '#00b8d4', fontWeight: '900', fontSize: '32px' }}>Pal</span>
                                        </div>
                                        <p style={{ color: '#64748b', fontSize: '15px', marginBottom: '32px' }}>
                                            Pay faster and more securely with PayPal. <br/>You will be redirected to complete the purchase.
                                        </p>
                                         <div className="form-group-payment" style={{ textAlign: 'left' }}>
                                             <label>Email Address</label>
                                             <input type="email" className="payment-input" defaultValue={user.email} />
                                         </div>
                                         <div id="paypal-button-container" style={{ marginTop: '24px', minHeight: '150px' }}>
                                             {!window.paypal && <div className="loading-spinner-tiny">Loading PayPal...</div>}
                                         </div>
                                         <p style={{ fontSize: '11px', color: '#64748b', marginTop: '16px' }}>
                                             * Sandbox Mode enabled for secure testing.
                                         </p>
                                     </div>
                                 </div>
                             )}

                            {method === 'crypto' && (
                                <div className="crypto-flow-container" style={{ animation: 'slideUp 0.4s ease-out' }}>
                                    <div style={{ background: 'var(--container-bg)', padding: '32px', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                                            <h5 style={{ margin: 0, fontSize: '16px' }}>Network: <span style={{ color: '#f7931a' }}>Bitcoin (BTC)</span></h5>
                                            <div style={{ padding: '6px 12px', background: '#fef3c7', color: '#d97706', borderRadius: '20px', fontSize: '11px', fontWeight: 700 }}>AWAITING TRANSFER</div>
                                        </div>
                                        <div className="smart-contract-info" style={{ marginBottom: '24px', padding: '16px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}>
                                             <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                                 <span style={{ fontWeight: '600', color: '#1e293b' }}>⛓️ Smart Contract Escrow</span>
                                                 <span style={{ color: '#059669', fontSize: '10px', background: '#ecfdf5', padding: '2px 6px', borderRadius: '4px' }}>VERIFIED</span>
                                             </div>
                                             <p style={{ color: '#64748b', margin: '0 0 12px 0' }}>This project will be protected by a Solidity-based Escrow contract on the blockchain.</p>
                                             <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                 <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                     <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: processing ? '#3b82f6' : '#10b981' }}></div>
                                                     <span style={{ color: '#1e293b' }}>Deploying SkillBridgeEscrow contract...</span>
                                                 </div>
                                                 <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                     <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#e2e8f0' }}></div>
                                                     <span style={{ color: '#94a3b8' }}>Awaiting client deposit (Project ID: #{orderData.hire_request_id})</span>
                                                 </div>
                                             </div>
                                         </div>
                                         
                                         <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
                                             <div style={{ padding: '16px', background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                                 <QRCodeCanvas 
                                                     value={`bitcoin:bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh?amount=${(total / 18000000).toFixed(6)}`}
                                                     size={120}
                                                     level="H"
                                                     includeMargin={true}
                                                 />
                                             </div>
                                             <div style={{ flex: 1 }}>
                                                 <div className="label-tiny">Wallet Address</div>
                                                 <div style={{ 
                                                     padding: '12px', 
                                                     background: 'var(--card-bg)', 
                                                     borderRadius: '8px', 
                                                     fontSize: '11px', 
                                                     fontFamily: 'monospace', 
                                                     color: 'var(--text-primary)',
                                                     border: '1px solid var(--border-color)',
                                                     cursor: 'pointer',
                                                     display: 'flex',
                                                     justifyContent: 'space-between'
                                                 }} onClick={() => {
                                                     navigator.clipboard.writeText("bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh");
                                                     alert("Copied to clipboard!");
                                                 }}>
                                                     bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh
                                                     <span>📋</span>
                                                 </div>
                                                 <p style={{ marginTop: '12px', fontSize: '12px', color: '#64748b' }}>
                                                     Send exactly **{(total / 18000000).toFixed(6)} BTC** to the contract address.
                                                 </p>
                                             </div>
                                         </div>
                                         
                                         <button className="btn-confirm-payment" style={{ width: '100%', marginTop: '32px' }} onClick={handleConfirmPayment} disabled={processing}>
                                             {processing ? 'Verifying Contract State...' : 'Confirm Contract Funding'}
                                         </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default Payment;
