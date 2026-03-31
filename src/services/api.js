import axios from 'axios'

export async function fetchExchangeRates(base = 'INR') {
  const url = `https://api.exchangerate-api.com/v4/latest/${encodeURIComponent(base)}`
  const { data } = await axios.get(url, { timeout: 8000 })
  return data
}

