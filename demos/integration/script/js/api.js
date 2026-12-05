const ACCESS_KEY = '006d1b53-1b31-49a9-a642-ba3fb1a544e6';
const ENDPOINT = 'https://api.web3forms.com/submit';

export async function sendFormData(form) {
    const formData = new FormData(form);
    formData.set('access_key', ACCESS_KEY);

    const response = await fetch(ENDPOINT, {
        method: 'POST',
        body: formData,
    });

    const data = await response.json().catch(()=>{});

    if(!response.ok || data.success === false) {
        throw new Error(data.message || 'Плаки-плаки, я не смог отправить данные');
    }

    return data;
}