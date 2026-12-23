import { NextFunction, Request, Response } from 'express'
import Joi from 'joi'

export const requestSchema = Joi.object({
	params: Joi.object({
		userID: Joi.number().required()
	}),
	query: Joi.object({
		format: Joi.string().valid('png', 'svg').default('png')
	}),
	body: Joi.object()
}).description('Example of the endpoint with multiple content types and error responses defined in responseSchema')

const errorResponseSchema = Joi.object({
	messages: Joi.array()
		.items(
			Joi.object({
				type: Joi.string().required(),
				message: Joi.string().required()
			})
		)
		.required()
})

export const responseSchema = Joi.alternatives(
	// 200
	Joi.binary().meta({ contentType: 'image/png' }).description('Returned if format is png'),
	Joi.string().meta({ contentType: 'image/svg+xml' }).description('Returned if format is svg'),
	// 404
	errorResponseSchema.keys({ code: Joi.string().valid('AVATAR_NOT_FOUND').required() }).meta({ statusCode: 404 }),
	// all other errors
	errorResponseSchema.meta({ className: 'ErrorResponse', statusCode: ['4XX', '5XX'] })
)

const AVATAR_PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
const AVATAR_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"><circle cx="0.5" cy="0.5" r="0.5" /></svg>'

export const businessLogic = (req: Request, res: Response, next: NextFunction) => {
	try {
		if (req.query.format === 'svg') {
			return res.type('image/svg+xml').send(AVATAR_SVG)
		}

		return res.type('image/png').send(Buffer.from(AVATAR_PNG, 'base64'))
	} catch (e) {
		return next(e)
	}
}
