import { IVenueRepository } from '../../domain/repositories/IVenueRepository'
import { Venue } from '../../domain/entities/Venue'

export class CreateVenueUseCase {
  constructor(private readonly venueRepository: IVenueRepository) {}

  async execute(
    addressOrLeagueId: string | number,
    addressOrToken: string,
    tokenOrLocationUrl?: string,
    locationUrlOrLeagueId?: string | number
  ): Promise<Venue> {
    let address: string
    let token: string
    let locUrl: string | undefined
    let leagueId: number | undefined

    if (typeof addressOrLeagueId === 'number') {
      leagueId = addressOrLeagueId
      address = addressOrToken
      token = tokenOrLocationUrl || ''
      locUrl = typeof locationUrlOrLeagueId === 'string' ? locationUrlOrLeagueId : undefined
    } else {
      address = addressOrLeagueId
      token = addressOrToken
      locUrl = tokenOrLocationUrl
      leagueId = typeof locationUrlOrLeagueId === 'number' ? locationUrlOrLeagueId : undefined
    }

    const trimmedAddress = address.trim()

    if (!trimmedAddress) {
      throw new Error('La dirección de la sede es obligatoria.')
    }

    if (trimmedAddress.length < 5) {
      throw new Error('Ingresa una dirección válida (mínimo 5 caracteres).')
    }

    if (!token) {
      throw new Error('Token de autenticación requerido.')
    }

    return await this.venueRepository.createVenue(
      leagueId || trimmedAddress,
      trimmedAddress,
      token,
      locUrl?.trim()
    )
  }
}
