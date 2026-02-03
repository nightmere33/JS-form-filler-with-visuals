// ==UserScript==
// @name         Mosaic Visa Form Auto-Filler (Multi-Applicant)
// @namespace    http://tampermonkey.net/
// @version      4.0
// @description  Automatically fills Mosaic Visa appointment form with multiple dynamic applicant IDs
// @author       Your Name
// @match        https://appointment.mosaicvisa.com/appointment/confirm
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    console.log('🚀 Mosaic Visa Auto-Filler (Multi-Applicant) started!');

    // Configuration: Applicant Data
    // Add data for each applicant here. Use same structure for all applicants you expect.
    const APPLICANT_DATA = [
        {
            // Applicant 1
            name: 'jhon',
            surname: 'oazli',
            gender: 'M',
            birthday: '1999-05-03',
            birth_place: 'Alger',
            marital_status: '1', // 1 = Married, 0 = Single
            father_name: 'Father Name',
            mother_name: 'Mother Name',
            occupation: 'Student/Trainee',
            passport_issued_by: 'Alger',
            passport_issue_date: '2020-01-01',
            passport_expiry: '2029-12-01',
            travel_document: '10' // 10 = Ordinary Passport
        },
        {
            // Applicant 2 (e.g., spouse)
            name: 'maria',
            surname: 'oaaai',
            gender: 'F',
            birthday: '1995-08-15',
            birth_place: 'Paris',
            marital_status: '1',
            father_name: 'Spouse Father',
            mother_name: 'Spouse Mother',
            occupation: 'Engineer',
            passport_issued_by: 'Paris',
            passport_issue_date: '2019-03-10',
            passport_expiry: '2028-12-01',
            travel_document: '10'
        },
        {
            // Applicant 3 (e.g., child)
            name: 'ahmed',
            surname: 'sssali',
            gender: 'M',
            birthday: '2015-11-22',
            birth_place: 'Alger',
            marital_status: '0',
            father_name: 'younes',
            mother_name: 'maria',
            occupation: 'Student/Trainee',
            passport_issued_by: 'Alger',
            passport_issue_date: '2021-06-15',
            passport_expiry: '2026-12-01',
            travel_document: '10'
        },
        {
            // Applicant 4 (if needed)
            name: 'fatima',
            surname: 'qsdazei',
            gender: 'F',
            birthday: '2018-02-14',
            birth_place: 'Alger',
            marital_status: '0',
            father_name: 'younes',
            mother_name: 'maria',
            occupation: 'Student/Trainee',
            passport_issued_by: 'Alger',
            passport_issue_date: '2022-04-20',
            passport_expiry: '2027-12-01',
            travel_document: '10'
        },
        {
            // Applicant 5 (if needed)
            name: 'ali',
            surname: 'azeazr',
            gender: 'M',
            birthday: '2020-07-30',
            birth_place: 'Alger',
            marital_status: '0',
            father_name: 'younes',
            mother_name: 'maria',
            occupation: 'Student/Trainee',
            passport_issued_by: 'Alger',
            passport_issue_date: '2023-01-10',
            passport_expiry: '2030-12-01',
            travel_document: '10'
        }
    ];

    // Common form data (applies to all)
    const COMMON_DATA = {
        slot: '08:20',
        visa: '1', // Tourism Single
        nationality: '31', // Algeria
        contact_address: '123 Main Street, Algiers',
        contact_city: 'Algiers',
        contact_postcode: '16000'
    };

    // Wait for page to load
    window.addEventListener('load', function() {
        setTimeout(fillForm, 1000);
    });

    // Function to extract all applicant IDs from the page
    function getAllApplicantIds() {
        console.log('🔍 Looking for Applicant IDs...');
        const applicantIds = [];

        // Method 1: From all h1 tags with passport icon
        const h1Elements = document.querySelectorAll('h1 i.fa-book');
        h1Elements.forEach((icon, index) => {
            const h1Element = icon.parentNode;
            const h1Text = h1Element.textContent || h1Element.innerText;
            const idMatch = h1Text.match(/\d+/);
            if (idMatch) {
                console.log(`✅ Found Applicant ${index + 1} ID: ${idMatch[0]}`);
                applicantIds.push(idMatch[0]);
            }
        });

        // Method 2: From all name input fields
        if (applicantIds.length === 0) {
            const nameInputs = document.querySelectorAll('input[name^="name["]');
            nameInputs.forEach((input, index) => {
                const nameAttr = input.getAttribute('name');
                const idMatch = nameAttr.match(/\[(\d+)\]/);
                if (idMatch && !applicantIds.includes(idMatch[1])) {
                    console.log(`✅ Found Applicant ${index + 1} ID in input: ${idMatch[1]}`);
                    applicantIds.push(idMatch[1]);
                }
            });
        }

        console.log(`📋 Found ${applicantIds.length} applicant(s):`, applicantIds);
        return applicantIds;
    }

    // Main function to fill the form
    function fillForm() {
        console.log('🎯 Starting to fill the form...');

        const applicantIds = getAllApplicantIds();

        if (applicantIds.length === 0) {
            console.error('❌ No applicant IDs found');
            showNotification('⚠️ Could not find any applicant IDs. Please fill manually.', 'warning');
            return;
        }

        let totalFieldsFilled = 0;
        const filledSections = [];

        // 1. Fill common form fields
        console.log('🔄 Filling common fields...');
        filledSections.push('Common Fields');

        if (setField('slot', COMMON_DATA.slot)) totalFieldsFilled++;
        if (setField('visa', COMMON_DATA.visa)) totalFieldsFilled++;
        if (setField('nationality', COMMON_DATA.nationality)) totalFieldsFilled++;
        if (setField('contact_address', COMMON_DATA.contact_address)) totalFieldsFilled++;
        if (setField('contact_city', COMMON_DATA.contact_city)) totalFieldsFilled++;
        if (setField('contact_postcode', COMMON_DATA.contact_postcode)) totalFieldsFilled++;

        // 2. Fill each applicant's section
        console.log(`🔄 Filling ${applicantIds.length} applicant(s)...`);

        applicantIds.forEach((applicantId, index) => {
            console.log(`📝 Processing Applicant ${index + 1} (ID: ${applicantId})`);

            const applicantData = APPLICANT_DATA[index] || APPLICANT_DATA[0]; // Use first if not enough data

            // Travel Document
            const travelDoc = document.querySelector(`select[name="document[${applicantId}]"]`);
            if (travelDoc) {
                travelDoc.value = applicantData.travel_document;
                totalFieldsFilled++;
            }

            // Name
            if (setField(`name${applicantId}`, applicantData.name)) totalFieldsFilled++;
            if (setField(`surname${applicantId}`, applicantData.surname)) totalFieldsFilled++;
            if (setRadio(`gender[${applicantId}]`, applicantData.gender)) totalFieldsFilled++;
            if (setField(`birthday${applicantId}`, applicantData.birthday)) totalFieldsFilled++;
            if (setField(`birth_place${applicantId}`, applicantData.birth_place)) totalFieldsFilled++;
            if (setRadio(`marital_status[${applicantId}]`, applicantData.marital_status)) totalFieldsFilled++;
            if (setField(`father_name${applicantId}`, applicantData.father_name)) totalFieldsFilled++;
            if (setField(`mother_name${applicantId}`, applicantData.mother_name)) totalFieldsFilled++;
            if (setField(`occupation${applicantId}`, applicantData.occupation)) totalFieldsFilled++;
            if (setField(`passport_issued_by${applicantId}`, applicantData.passport_issued_by)) totalFieldsFilled++;
            if (setField(`passport_issue_date${applicantId}`, applicantData.passport_issue_date)) totalFieldsFilled++;
            if (setField(`passport_expiry${applicantId}`, applicantData.passport_expiry)) totalFieldsFilled++;

            filledSections.push(`Applicant ${index + 1}`);
        });

        // 3. Fill dates (common but depend on current date)
        const today = new Date();
        const departureDate = new Date(today);
        departureDate.setMonth(departureDate.getMonth() + 1);
        const returnDate = new Date(departureDate);
        returnDate.setDate(returnDate.getDate() + 15);

        if (setField('departure_date', departureDate.toISOString().split('T')[0])) totalFieldsFilled++;
        if (setField('return_date', returnDate.toISOString().split('T')[0])) totalFieldsFilled++;

        // 4. Agreement checkbox
        const agreement = document.getElementById('agreement-checkbox');
        if (agreement) {
            agreement.checked = true;
            agreement.dispatchEvent(new Event('change', { bubbles: true }));
            console.log('✅ Agreement checkbox checked');
            totalFieldsFilled++;
        }

        // Show completion summary
        console.log(`\n✅ FORM FILLING COMPLETE!`);
        console.log(`📊 Filled ${totalFieldsFilled} fields across ${applicantIds.length} applicant(s)`);
        console.log(`📋 Sections filled: ${filledSections.join(', ')}`);

        // Show notification
        showNotification(
            `✅ Form filled successfully!<br>` +
            `${totalFieldsFilled} fields completed<br>` +
            `${applicantIds.length} applicant(s) processed<br>` +
            `Please solve CAPTCHA and click "Next Step"`,
            'success'
        );

        // Scroll to CAPTCHA
        setTimeout(() => {
            const recaptcha = document.getElementById('recaptcha');
            if (recaptcha) {
                recaptcha.scrollIntoView({ behavior: 'smooth', block: 'center' });
                console.log('📜 Scrolled to CAPTCHA');
            }
        }, 1000);

        // Add refresh button
        addRefreshButton();
    }

    // Helper function to set text/select fields
    function setField(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.value = value;
            element.dispatchEvent(new Event('change', { bubbles: true }));
            element.dispatchEvent(new Event('input', { bubbles: true }));
            console.log(`✅ ${id}: ${value}`);
            return true;
        }
        return false;
    }

    // Helper function to set radio buttons
    function setRadio(name, value) {
        const element = document.querySelector(`input[name="${name}"][value="${value}"]`);
        if (element) {
            element.checked = true;
            element.dispatchEvent(new Event('change', { bubbles: true }));
            console.log(`✅ ${name}: ${value}`);
            return true;
        }
        return false;
    }

    // Function to show notification
    function showNotification(message, type = 'success') {
        const existing = document.getElementById('tm-notification');
        if (existing) existing.remove();

        const colors = {
            success: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            warning: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
            info: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
        };

        const notification = document.createElement('div');
        notification.id = 'tm-notification';
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${colors[type] || colors.success};
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            z-index: 10000;
            font-family: Arial, sans-serif;
            font-size: 14px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.2);
            max-width: 350px;
            animation: slideIn 0.3s ease-out;
        `;

        notification.innerHTML = `
            <div style="font-weight: bold; margin-bottom: 5px; display: flex; align-items: center; gap: 8px;">
                ${type === 'success' ? '✅' : type === 'warning' ? '⚠️' : 'ℹ️'}
                <span>Mosaic Visa Auto-Filler</span>
            </div>
            <div>${message}</div>
            <div style="font-size: 12px; margin-top: 8px; opacity: 0.9; border-top: 1px solid rgba(255,255,255,0.2); padding-top: 5px;">
                ${applicantIds.length || 0} applicant(s) processed
            </div>
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.animation = 'slideOut 0.3s ease-out';
                setTimeout(() => notification.remove(), 300);
            }
        }, 5000);
    }

    // Add refresh button
    function addRefreshButton() {
        const existingBtn = document.getElementById('tm-refresh-btn');
        if (existingBtn) existingBtn.remove();

        const button = document.createElement('button');
        button.id = 'tm-refresh-btn';
        button.innerHTML = '🔄 REFILL FORM';
        button.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
            color: white;
            border: none;
            padding: 12px 20px;
            border-radius: 8px;
            cursor: pointer;
            z-index: 9999;
            font-weight: bold;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            transition: all 0.3s;
            font-size: 14px;
        `;

        button.onmouseover = () => {
            button.style.transform = 'scale(1.05)';
            button.style.boxShadow = '0 6px 16px rgba(0,0,0,0.3)';
        };

        button.onmouseout = () => {
            button.style.transform = 'scale(1)';
            button.style.boxShadow = '0 4px 12px rgba(0,0,0,0.2)';
        };

        button.onclick = () => {
            button.disabled = true;
            button.innerHTML = '⏳ Refilling...';
            setTimeout(() => {
                location.reload();
            }, 500);
        };

        document.body.appendChild(button);
    }

    // Add manual trigger button
    setTimeout(() => {
        const manualBtn = document.createElement('button');
        manualBtn.innerHTML = '⚡ FILL NOW';
        manualBtn.style.cssText = `
            position: fixed;
            top: 10px;
            right: 10px;
            background: linear-gradient(135deg, #ff6b6b 0%, #ffa8a8 100%);
            color: white;
            border: none;
            padding: 10px 15px;
            border-radius: 6px;
            cursor: pointer;
            z-index: 9999;
            font-weight: bold;
            box-shadow: 0 2px 8px rgba(0,0,0,0.2);
            font-size: 13px;
        `;

        manualBtn.onclick = fillForm;
        document.body.appendChild(manualBtn);
    }, 500);

    console.log('📝 Script loaded successfully. Ready to fill multi-applicant form.');
    console.log('You can also click the "⚡ FILL NOW" button in top-right.');

    // Global variable for notification access
    window.applicantIds = [];

})();
