import axios, { AxiosError } from 'axios'
import FormData from 'form-data'

import { env } from '../config/env'

type GatewayError = Error & {
  statusCode?: number
}

function extractGatewayError(error: unknown, fallback: string): GatewayError {
  if (error instanceof AxiosError) {
    if (error.code === 'ECONNABORTED') {
      return Object.assign(new Error('The upstream analysis request timed out. Please try again.'), { statusCode: 504 })
    }
    const detail =
      typeof error.response?.data?.detail === 'string'
        ? error.response.data.detail
        : typeof error.response?.data?.error === 'string'
          ? error.response.data.error
          : Array.isArray(error.response?.data?.detail)
            ? error.response?.data?.detail?.map((item: { msg?: string }) => item.msg).filter(Boolean).join(', ')
            : typeof error.message === 'string'
              ? error.message
          : null
    return Object.assign(new Error(detail ?? fallback), {
      statusCode: error.response?.status ?? 502,
    })
  }
  return error instanceof Error ? error : new Error(fallback)
}

export async function forwardImageToFastAPI(
  fileBuffer: Buffer,
  mimetype: string,
  originalname: string,
): Promise<any> {
  const form = new FormData()
  form.append('file', fileBuffer, {
    filename: originalname,
    contentType: mimetype,
  })

  try {
    const response = await axios.post(`${env.FASTAPI_URL}/ai/analyze/image`, form, {
      headers: form.getHeaders(),
      timeout: 60_000,
    })
    return response.data
  } catch (error) {
    throw extractGatewayError(error, 'Image analysis failed.')
  }
}

export async function forwardPDFToFastAPI(fileBuffer: Buffer, originalname: string): Promise<any> {
  const form = new FormData()
  form.append('file', fileBuffer, {
    filename: originalname,
    contentType: 'application/pdf',
  })

  try {
    const response = await axios.post(`${env.FASTAPI_URL}/ai/analyze/pdf`, form, {
      headers: form.getHeaders(),
      timeout: 30_000,
    })
    return response.data
  } catch (error) {
    throw extractGatewayError(error, 'PDF analysis failed.')
  }
}

export async function forwardURLToFastAPI(url: string, requestId: string): Promise<any> {
  try {
    const response = await axios.post(
      `${env.FASTAPI_URL}/ai/analyze/url`,
      { url, request_id: requestId },
      { timeout: 60_000 },
    )
    return response.data
  } catch (error) {
    throw extractGatewayError(error, 'URL analysis failed.')
  }
}
